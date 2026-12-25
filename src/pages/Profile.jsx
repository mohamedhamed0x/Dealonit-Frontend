import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "../services/axios";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import CongratulationsModal from "../components/CongratulationsModal";
import ClosureConfirmDialog from "../components/Profile/ClosureConfirmDialog";
import ListingEditModal from "../components/Profile/ListingEditModal";
import ListingsSection from "../components/Profile/ListingsSection";
import ProfileAlert from "../components/Profile/ProfileAlert";
import ProfileHeader from "../components/Profile/ProfileHeader";
import ProfileSummary from "../components/Profile/ProfileSummary";
import VerificationSection from "../components/Profile/VerificationSection";
import { getApiErrorMessage } from "../utils/apiError";
import {
  isValidSaudiPhone,
  normalizeSaudiPhone,
} from "../utils/saudiPhone";
import {
  claimCelebrationOnce,
  getListingSoldCelebration,
} from "../utils/successCelebrations";

const Profile = () => {
  const { user, setUser, loading: authLoading } = useAuth();
  const { direction, language, t } = useLanguage();
  const navigate = useNavigate();
  const isArabic = language === "ar";
  const userId = user?._id || user?.id || null;

  // الحالات المشتركة
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", message: "" });

  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingListing, setEditingListing] = useState(null);
  const [editError, setEditError] = useState("");
  const [closingListing, setClosingListing] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const shownCelebrationsRef = useRef(new Set());

  const handleCloseDialog = useCallback(() => {
    setClosingListing(null);
  }, []);
  const closeCelebration = useCallback(() => setCelebration(null), []);

  // YES: for a post-sale commission listing the dialog supplies the declared
  // actual sale price and explicit confirmation. Prepaid listings close as sold
  // without any extra payment or commission. Legacy listings snapshot the
  // admin-configured fixed commission and proceed to payment.
  const handleListingCloseYes = async (listing, payload = {}) => {
    if (!listing?._id || actionLoading) return;
    setActionLoading(true);
    setAlert({ type: "", message: "" });
    setCelebration(null);
    try {
      const requestBody = { sold: true };
      if (listing.pricingModel === "POST_SALE_COMMISSION") {
        requestBody.salePrice = payload.salePrice;
        requestBody.saleConfirmed = payload.saleConfirmed === true;
      }
      const res = await api.post(
        `/listings/${listing._id}/closure`,
        requestBody,
        { params: { lang: language } },
      );
      const data = res.data?.data || {};
      setClosingListing(null);

      // Only a backend response that explicitly confirms a sold closure closed
      // without an additional payment unlocks the celebration and success UI.
      const celebrationEvent = getListingSoldCelebration(res, listing._id);
      if (celebrationEvent) {
        setListings((prev) =>
          prev.map((item) =>
            item._id === listing._id
              ? { ...item, ...(data.listing || {}), status: "closed" }
              : item,
          ),
        );
        setAlert({
          type: "success",
          message:
            res.data?.message || t("closureSoldWithoutPaymentSuccess"),
        });
        if (
          claimCelebrationOnce(shownCelebrationsRef.current, celebrationEvent)
        ) {
          setCelebration({
            ...celebrationEvent,
            listingTitle: listing.title || celebrationEvent.listingTitle || "",
          });
        }
        return;
      }

      const paymentRequired =
        res.data?.paymentRequired === true ||
        data.paymentRequired === true ||
        Boolean(data.payment);
      if (paymentRequired) {
        navigate(`/payment/${listing._id}`, {
          state: {
            payment: data.payment,
            closure: data.closure,
            listingTitle: listing.title,
          },
        });
        return;
      }

      setAlert({
        type: "error",
        message: t("closureRequestError"),
      });
    } catch (err) {
      setClosingListing(null);
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, t, "closureRequestError"),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleListingPay = (listing) => {
    if (!listing?._id) return;
    navigate(`/payment/${listing._id}`, {
      state: {
        listingTitle: listing.title,
        pricingModel: listing.pricingModel,
      },
    });
  };

  // NO: close the advertisement once without payment and remove it from the
  // active listings list.
  const handleListingCloseNo = async (listing) => {
    if (!listing?._id || actionLoading) return;
    setActionLoading(true);
    setAlert({ type: "", message: "" });
    try {
      const res = await api.post(
        `/listings/${listing._id}/closure`,
        { sold: false },
        { params: { lang: language } },
      );
      setListings((prev) =>
        prev.filter((item) => item._id !== listing._id),
      );
      setClosingListing(null);
      setAlert({
        type: "success",
        message: res.data?.message || t("closureClosedSuccess"),
      });
    } catch (err) {
      setClosingListing(null);
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, t, "closureCloseError"),
      });
    } finally {
      setActionLoading(false);
    }
  };

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  // جلب إعلانات المستخدم والتصنيفات
  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;
    const loadProfileData = async () => {
      await Promise.resolve();
      if (!active) return;
      setListings([]);
      setListingsLoading(true);
      setAlert({ type: "", message: "" });

      if (!userId) {
        setListingsLoading(false);
        return;
      }

      try {
        const res = await api.get(`/users/${userId}/listings`);
        if (active) setListings(res.data?.data || []);
      } catch (err) {
        if (active) {
          setAlert({
            type: "error",
            message: getApiErrorMessage(err, t, "profileLoadListingsError"),
          });
        }
      } finally {
        if (active) setListingsLoading(false);
      }

      try {
        const res = await api.get("/categories");
        if (active) setCategories(res.data?.data || res.data || []);
      } catch {
        // Keep the active category list when categories cannot be refreshed.
      }
    };

    loadProfileData();
    return () => {
      active = false;
    };
  }, [authLoading, isArabic, t, userId]);

  // تحديث البروفايل
  const handleProfileSave = async (e) => {
    e.preventDefault();
    const normalizedPhone = normalizeSaudiPhone(profileData.phone);
    if (normalizedPhone && !isValidSaudiPhone(normalizedPhone)) {
      setAlert({ type: "error", message: t("phoneInvalid") });
      return;
    }
    setIsSavingProfile(true);
    setAlert({ type: "", message: "" });

    try {
      const response = await api.put(
        "/users/me",
        {
          name: profileData.name,
          email: profileData.email,
          phone: normalizedPhone,
        },
        { params: { lang: language } },
      );
      const updatedUser = response.data?.data || response.data || {};
      const nextUser = {
        ...user,
        ...updatedUser,
        phone: normalizedPhone,
      };
      setUser(nextUser);
      setProfileData({
        name: nextUser.name || "",
        email: nextUser.email || "",
        phone: nextUser.phone || "",
      });
      // Keep the seller phone shown on listings in sync immediately after the
      // profile update; public pages fetch the updated value from the backend.
      setListings((current) =>
        current.map((item) => {
          const owner = item?.userId;
          if (
            owner &&
            typeof owner === "object" &&
            String(owner._id ?? owner.id) === String(userId)
          ) {
            return {
              ...item,
              userId: { ...owner, phone: nextUser.phone || "" },
            };
          }
          return item;
        }),
      );
      setIsEditingProfile(false);
      setAlert({
        type: "success",
        message: t("profileUpdateSuccess"),
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, t, "profileUpdateError"),
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // تعديل إعلان
  const handleListingUpdate = async (id, formData, images) => {
    setActionLoading(true);
    setEditError("");
    try {
      const data = new FormData();
      const alwaysSendKeys = new Set(["detailedAddress", "lat", "lng"]);
      Object.entries(formData).forEach(([key, val]) => {
        if (val || alwaysSendKeys.has(key)) {
          data.append(key, val ?? "");
        }
      });
      images.forEach((img) => data.append("images", img));

      const res = await api.put(`/listings/${id}`, data, {
        params: { lang: language },
      });
      const updated = res.data?.data || res.data;

      setListings((current) =>
        current.map((item) =>
          item._id === id ? { ...item, ...updated } : item,
        ),
      );
      setEditingListing(null);
      setEditError("");
      setAlert({
        type: "success",
        message: isArabic
          ? "تم تعديل الإعلان بنجاح"
          : "Listing updated successfully",
      });
    } catch (err) {
      setEditError(getApiErrorMessage(err, t, "listingUpdateError"));
    } finally {
      setActionLoading(false);
    }
  };

  // حذف إعلان
  const handleListingDelete = async (listingId) => {
    if (
      !window.confirm(
        isArabic
          ? "هل أنت متأكد من حذف هذا الإعلان نهائياً؟"
          : "Are you sure you want to delete this listing?",
      )
    )
      return;

    setActionLoading(true);
    try {
      await api.delete(`/listings/${listingId}`);
      setListings((prev) => prev.filter((item) => item._id !== listingId));
      setAlert({
        type: "success",
        message: isArabic
          ? "تم حذف الإعلان بنجاح"
          : "Listing deleted successfully",
      });
    } catch (err) {
      setAlert({
        type: "error",
        message: getApiErrorMessage(err, t, "listingDeleteError"),
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#dc2626]" size={36} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div
      className="min-h-screen bg-[#f8fafc] px-4 py-8 md:px-8"
      dir={direction}
    >
      <div className="mx-auto max-w-6xl">
        <ProfileHeader
          isArabic={isArabic}
          isEditingProfile={isEditingProfile}
          onEditStart={() => setIsEditingProfile(true)}
        />

        <ProfileAlert alert={alert} setAlert={setAlert} isArabic={isArabic} />

        <ProfileSummary
          user={user}
          listings={listings}
          isArabic={isArabic}
          isEditingProfile={isEditingProfile}
          profileData={profileData}
          setProfileData={setProfileData}
          handleProfileSave={handleProfileSave}
          isSavingProfile={isSavingProfile}
          setIsEditingProfile={setIsEditingProfile}
        />

        <VerificationSection user={user} />

        <ListingsSection
          listings={listings}
          listingsLoading={listingsLoading}
          isArabic={isArabic}
          actionLoading={actionLoading}
          onEdit={(listing) => {
            setEditError("");
            setEditingListing(listing);
          }}
          onDelete={handleListingDelete}
          onClose={(listing) => setClosingListing(listing)}
          onPay={handleListingPay}
        />

        {closingListing && (
          <ClosureConfirmDialog
            listing={closingListing}
            loading={actionLoading}
            onYes={handleListingCloseYes}
            onNo={handleListingCloseNo}
            onCancel={handleCloseDialog}
          />
        )}

        {editingListing && (
          <ListingEditModal
            listing={editingListing}
            categories={categories}
            isArabic={isArabic}
            loading={actionLoading}
            error={editError}
            onClose={() => {
              setEditingListing(null);
              setEditError("");
            }}
            onSave={handleListingUpdate}
          />
        )}
      </div>
      <CongratulationsModal
        open={Boolean(celebration)}
        title={celebration ? t(celebration.titleKey) : ""}
        message={celebration ? t(celebration.messageKey) : ""}
        detail={celebration?.listingTitle || ""}
        onClose={closeCelebration}
      />
    </div>
  );
};

export default Profile;
