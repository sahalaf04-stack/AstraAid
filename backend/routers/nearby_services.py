import os
import math
import logging
import asyncio

from pathlib import Path
from datetime import datetime, timedelta

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Query


# =====================================================
# CONFIGURATION
# =====================================================

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/nearby-services",
    tags=["Nearby Emergency Services"]
)

# Load backend/.env
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")

GEOAPIFY_API_KEY = os.getenv("GEOAPIFY_API_KEY")

GEOAPIFY_URL = "https://api.geoapify.com/v2/places"

# Search each category independently.
# Ambulance uses emergency.ambulance_station.
SERVICE_CATEGORIES = [
    "healthcare.hospital",
    "healthcare.clinic_or_praxis",
    "service.police",
    "service.fire_station",
    "emergency.ambulance_station",
    "healthcare.pharmacy",
    "commercial.health_and_beauty.pharmacy",
]
RESULT_LIMIT = 500

# Cache configuration
CACHE_DURATION = timedelta(minutes=5)
STALE_CACHE_DURATION = timedelta(minutes=30)

cache = {}
cache_lock = asyncio.Lock()


# =====================================================
# DISTANCE CALCULATION
# =====================================================

def calculate_distance(lat1, lon1, lat2, lon2):

    earth_radius = 6371

    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)

    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

    return round(earth_radius * c, 2)


# =====================================================
# SERVICE CLASSIFICATION
# =====================================================

def classify_service(categories, name=""):

    categories = [
        str(category).lower()
        for category in (categories or [])
    ]

    name = (name or "").lower()

    if any("police" in c for c in categories):
        return "police"

    if any("fire_station" in c for c in categories):
        return "fire_station"

    if any("ambulance" in c for c in categories):
        return "ambulance"

    if any("pharmacy" in c for c in categories):
        return "pharmacy"

    if "pharmacy" in name or "chemist" in name:
        return "pharmacy"

    if any("hospital" in c for c in categories):
        return "hospital"

    if any(
        "clinic" in c or "medical" in c
        for c in categories
    ):
        return "clinic"

    if "police station" in name:
        return "police"

    if "fire station" in name:
        return "fire_station"

    if "ambulance" in name:
        return "ambulance"

    if "hospital" in name:
        return "hospital"

    if "clinic" in name:
        return "clinic"

    if any(c.startswith("healthcare") for c in categories):
        return "healthcare"

    return "other"
# =====================================================
# PHONE NUMBER EXTRACTION
# =====================================================

def get_phone(properties):

    phone = properties.get("phone")

    if not phone:
        contact = properties.get("contact") or {}

        if isinstance(contact, dict):
            phone = contact.get("phone")

    if not phone:

        datasource = properties.get("datasource") or {}
        raw_data = datasource.get("raw") or {}

        if isinstance(raw_data, dict):
            phone = (
                raw_data.get("phone")
                or raw_data.get("contact:phone")
                or raw_data.get("contact:mobile")
            )

    return phone or "Phone number not available"


# =====================================================
# PROCESS GEOAPIFY RESULTS
# =====================================================

def process_results(data, user_lat, user_lon):

    services = []

    features = data.get("features", [])

    for feature in features:

        properties = feature.get("properties") or {}

        # Get coordinates
        lat = properties.get("lat")
        lon = properties.get("lon")

        # Fallback to geometry coordinates
        if lat is None or lon is None:

            geometry = feature.get("geometry") or {}
            coordinates = geometry.get("coordinates", [])

            if len(coordinates) >= 2:
                lon = coordinates[0]
                lat = coordinates[1]

        if lat is None or lon is None:
            continue

        try:
            lat = float(lat)
            lon = float(lon)
        except (TypeError, ValueError):
            continue

        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            continue

        # Service name
        name = (
    properties.get("name")
    or properties.get("address_line1")
    or "Nearby Service"
)

        # Categories
        categories = properties.get("categories") or []

        service_type = classify_service(
            categories,
            name
        )

        # Address
        address = (
            properties.get("formatted")
            or properties.get("address_line2")
            or properties.get("address_line1")
            or "Address not available"
        )

        # Phone number
        phone = get_phone(properties)

        # Distance
        distance = calculate_distance(
            user_lat,
            user_lon,
            lat,
            lon
        )

        # Unique ID
        service_id = (
            properties.get("place_id")
            or feature.get("id")
            or f"{lat}_{lon}"
        )

        services.append({
            "id": str(service_id),
            "name": name,
            "type": service_type,
            "category": service_type,
            "address": address,
            "phone": phone,
            "latitude": lat,
            "longitude": lon,
            "lat": lat,
            "lon": lon,
            "distance": distance,
            "distance_km": distance
        })

    return services


# =====================================================
# FETCH ONE SERVICE CATEGORY
# =====================================================

async def fetch_category(
    client,
    category,
    lat,
    lon,
    radius,
    headers
):

    params = {
        "categories": category,
        "filter": f"circle:{lon},{lat},{radius}",
        "bias": f"proximity:{lon},{lat}",
        "limit": RESULT_LIMIT,
        "lang": "en"
    }

    response = await client.get(
        GEOAPIFY_URL,
        params=params,
        headers=headers
    )

    if response.status_code != 200:

        logger.error(
            "Geoapify category '%s' failed. "
            "Status: %s. Response: %s",
            category,
            response.status_code,
            response.text[:1000]
        )

        response.raise_for_status()

    data = response.json()

    services = process_results(
        data,
        lat,
        lon
    )

    logger.info(
        "Category '%s': %s services found",
        category,
        len(services)
    )

    return services


# =====================================================
# FETCH ALL EMERGENCY SERVICES
# =====================================================

async def fetch_geoapify(lat, lon, radius):

    if not GEOAPIFY_API_KEY:
        raise RuntimeError(
            "GEOAPIFY_API_KEY is missing from backend/.env"
        )

    headers = {
        "x-api-key": GEOAPIFY_API_KEY
    }

    timeout = httpx.Timeout(
        connect=10,
        read=30,
        write=10,
        pool=5
    )

    all_services = {}
    successful_categories = 0

    async with httpx.AsyncClient(
        timeout=timeout
    ) as client:

        for category in SERVICE_CATEGORIES:

            try:

                services = await fetch_category(
                    client,
                    category,
                    lat,
                    lon,
                    radius,
                    headers
                )

                successful_categories += 1

                # Combine and remove duplicates
                for service in services:

                    service_id = service["id"]

                    all_services[service_id] = service

            except httpx.HTTPStatusError as error:

                logger.error(
                    "Skipping category '%s'. HTTP %s: %s",
                    category,
                    error.response.status_code,
                    error.response.text[:1000]
                )

                continue

            except Exception as error:

                logger.exception(
                    "Failed to fetch category '%s': %s",
                    category,
                    error
                )

                continue

    # If every category failed, report an API failure.
    if successful_categories == 0:
        raise RuntimeError(
            "All Geoapify category searches failed. "
            "Check the API key, category names and API response logs."
        )

    result = list(all_services.values())

    # Nearest services first
    result.sort(
        key=lambda service: service["distance"]
    )

    logger.info(
        "Successful categories: %s/%s",
        successful_categories,
        len(SERVICE_CATEGORIES)
    )

    logger.info(
        "Total unique emergency services: %s",
        len(result)
    )

    return result


# =====================================================
# NEARBY SERVICES API
# =====================================================

@router.get("/")
async def get_nearby_services(

    lat: float = Query(
        ...,
        description="Current GPS latitude"
    ),

    lon: float = Query(
        ...,
        description="Current GPS longitude"
    ),

    radius: int = Query(
        10000,
        ge=100,
        le=50000,
        description="Search radius in metres"
    )
):

    # Validate coordinates
    if not -90 <= lat <= 90:
        raise HTTPException(
            status_code=400,
            detail="Invalid latitude."
        )

    if not -180 <= lon <= 180:
        raise HTTPException(
            status_code=400,
            detail="Invalid longitude."
        )

    cache_key = (
        round(lat, 4),
        round(lon, 4),
        radius
    )

    now = datetime.utcnow()

    # -------------------------------------------------
    # CHECK CACHE
    # -------------------------------------------------

    async with cache_lock:

        cached_data = cache.get(cache_key)

        if cached_data:

            age = now - cached_data["timestamp"]

            if age < CACHE_DURATION:

                return {
                    "success": True,
                    "services": cached_data["services"],
                    "count": len(cached_data["services"]),
                    "source": "cache",
                    "message": "Nearby emergency services retrieved successfully."
                }

    # -------------------------------------------------
    # FETCH FROM GEOAPIFY
    # -------------------------------------------------

    try:

        services = await fetch_geoapify(
            lat,
            lon,
            radius
        )

        # Save successful response
        async with cache_lock:

            cache[cache_key] = {
                "services": services,
                "timestamp": datetime.utcnow()
            }

        return {
            "success": True,
            "services": services,
            "count": len(services),
            "source": "Geoapify",
            "message": "Nearby emergency services retrieved successfully."
        }

    except Exception as error:

        logger.exception(
            "NEARBY SERVICES API FAILED: %s",
            error
        )

        # -------------------------------------------------
        # USE STALE CACHE IF AVAILABLE
        # -------------------------------------------------

        async with cache_lock:

            cached_data = cache.get(cache_key)

            if cached_data:

                age = (
                    datetime.utcnow()
                    - cached_data["timestamp"]
                )

                if age < STALE_CACHE_DURATION:

                    return {
                        "success": True,
                        "services": cached_data["services"],
                        "count": len(cached_data["services"]),
                        "source": "stale_cache",
                        "message": "Showing previously retrieved nearby services."
                    }

        raise HTTPException(
            status_code=503,
            detail=(
                "Unable to retrieve nearby emergency services. "
                "Please try again."
            )
        )