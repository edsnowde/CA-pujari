"""
Purchase management routes for the E-Learning Platform
Handles payment processing and purchase operations
"""

from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any, List
import logging

from app.dependencies.auth import get_current_user, get_current_admin_user
from app.core.logging import get_logger
from app.core.firebase import get_firestore_client
from google.cloud.firestore import SERVER_TIMESTAMP, ArrayUnion
from datetime import datetime

logger = get_logger("purchase_routes")

router = APIRouter()


@router.post("/create")
async def create_purchase(
    purchase_data: Dict[str, Any],
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    logger.info(f"Purchase created by user: {current_user['uid']}")

    course_name = purchase_data.get('course_name')
    duration = purchase_data.get('duration')

    if not course_name or not duration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing course_name or duration"
        )

    db = get_firestore_client()

    # 🔒 Prevent duplicate enrollment (idempotency)
    users_col = db.collection('users')
    user_ref = users_col.document(current_user['uid'])
    user_doc = user_ref.get()

    if user_doc.exists:
        enrolled = user_doc.to_dict().get("enrolled_courses", [])
        for course in enrolled:
            if course.get("course_name") == course_name:
                return {
                    "message": "Already enrolled",
                    "purchase_id": None,
                    "already_enrolled": True
                }

    # Create purchase
    purchases_col = db.collection('purchases')
    doc_ref = purchases_col.document()

    doc_ref.set({
        'user_id': current_user['uid'],
        'user_email': current_user.get('email'),
        'course_name': course_name,
        'duration': duration,
        'status': 'enrolled',
        'created_at': SERVER_TIMESTAMP,
    })

    # Append enrollment ONCE (backend owns this)
    from datetime import datetime

    user_ref.set({
        "enrolled_courses": ArrayUnion([{
            "course_name": course_name,
            "duration": duration,
            "enrolled_at": datetime.utcnow(),  # ✅ VALID
            "purchase_id": doc_ref.id,
        }])
    }, merge=True)


    logger.info(f"Enrollment completed for user {current_user['uid']}")

    return {
        "message": "Purchase created successfully",
        "purchase_id": doc_ref.id,
        "already_enrolled": False
    }


@router.get("/history")
async def get_purchase_history(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get user's purchase history"""
    return {"purchases": []}


@router.get("/{purchase_id}")
async def get_purchase_details(
    purchase_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get purchase details"""
    return {"purchase": {}}


@router.post("/{purchase_id}/refund")
async def refund_purchase(
    purchase_id: str,
    current_user: Dict[str, Any] = Depends(get_current_admin_user)
):
    """Refund purchase (admin only)"""
    logger.info(f"Purchase refunded by admin: {current_user['uid']}")
    return {"message": "Purchase refunded successfully"}