"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import PushNotificationSettings from "@/components/notifications/PushNotificationSettings";
import {
  Settings as SettingsIcon,
  Save,
  Loader2,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Globe,
  Shield,
} from "lucide-react";

const DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
] as const;

export default function SettingsPage() {
  const [settings, setSettings] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/settings");
      if (res.data?.success) {
        const data = res.data.data;
        // Ensure default 7-day structure if missing
        if (!data.businessHours?.monday) {
          data.businessHours = {
            monday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            tuesday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            wednesday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            thursday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            friday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            saturday: {
              isOpen: true,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
            sunday: {
              isOpen: false,
              openingTime: "10:00 AM",
              closingTime: "06:00 PM",
            },
          };
        }
        if (!data.address) data.address = {};
        setSettings(data);
      }
    } catch (err: any) {
      console.error("Failed to load settings", err);
      setError(
        "Could not connect to settings API. Please verify server connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleDayChange = (
    dayKey: string,
    field: "isOpen" | "openingTime" | "closingTime",
    val: any,
  ) => {
    setSettings((prev: any) => ({
      ...prev,
      businessHours: {
        ...prev.businessHours,
        [dayKey]: {
          ...prev.businessHours?.[dayKey],
          [field]: val,
        },
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      // Validate open day timings
      for (const d of DAYS) {
        const schedule = settings?.businessHours?.[d.key];
        if (schedule?.isOpen) {
          if (!schedule.openingTime?.trim() || !schedule.closingTime?.trim()) {
            throw new Error(
              `Please specify both opening and closing times for ${d.label}.`,
            );
          }
        }
      }

      const res = await api.put("/admin/settings", settings);
      if (res.data?.success) {
        setSuccessMessage(
          "Business settings & operating hours saved successfully.",
        );
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update settings",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#1D3124]" />
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8A7B6A]">
          Loading Settings...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            Website & Business Settings
          </h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Configure centralized branding, contact links, address in Kochi, and
            7-day operational schedules.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Push Notification & Device Management Settings */}
      <PushNotificationSettings />

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Core Identity */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-serif font-bold text-sm text-[#1D3124] pb-2 border-b border-[#EAE3D2] flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-700" />
            <span>Business Identity</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Business Name
              </label>
              <input
                type="text"
                required
                value={settings?.businessName || ""}
                onChange={(e) =>
                  setSettings({ ...settings, businessName: e.target.value })
                }
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Founder Name
              </label>
              <input
                type="text"
                required
                value={settings?.founderName || ""}
                onChange={(e) =>
                  setSettings({ ...settings, founderName: e.target.value })
                }
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-[#4E4438] mb-1">
              Brand Tagline
            </label>
            <input
              type="text"
              value={settings?.tagline || ""}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#4E4438] mb-1">
              Company Description
            </label>
            <textarea
              rows={2}
              value={settings?.description || ""}
              onChange={(e) =>
                setSettings({ ...settings, description: e.target.value })
              }
              className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-serif font-bold text-sm text-[#1D3124] pb-2 border-b border-[#EAE3D2] flex items-center gap-2">
            <Phone className="w-4 h-4 text-emerald-700" />
            <span>Contact Channels & Telephony</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Primary Phone Number (tel: link)
              </label>
              <input
                type="text"
                required
                value={settings?.phoneNumber || settings?.phone || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    phoneNumber: e.target.value,
                    phone: e.target.value,
                  })
                }
                placeholder="+91 79077 22132"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                WhatsApp Business Number
              </label>
              <input
                type="text"
                required
                value={settings?.whatsappNumber || settings?.whatsapp || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    whatsappNumber: e.target.value,
                    whatsapp: e.target.value,
                  })
                }
                placeholder="+91 79077 22132"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Instagram Profile URL
              </label>
              <input
                type="url"
                value={settings?.instagram || ""}
                onChange={(e) =>
                  setSettings({ ...settings, instagram: e.target.value })
                }
                placeholder="https://www.instagram.com/newleaf_interiors43/"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Website Domain URL
              </label>
              <input
                type="url"
                value={settings?.domain || ""}
                onChange={(e) =>
                  setSettings({ ...settings, domain: e.target.value })
                }
                placeholder="https://newleaf-interior.in/"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
              />
            </div>
          </div>
        </div>

        {/* Structured Address */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="font-serif font-bold text-sm text-[#1D3124] pb-2 border-b border-[#EAE3D2] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>Studio Location & Structured Address</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={
                  settings?.address?.street || settings?.address?.line1 || ""
                }
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: {
                      ...settings?.address,
                      street: e.target.value,
                      line1: e.target.value,
                    },
                  })
                }
                placeholder="14/1284, Augustus Cyril Line"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Area / Locality
              </label>
              <input
                type="text"
                value={settings?.address?.area || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings?.address, area: e.target.value },
                  })
                }
                placeholder="Nazareth"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                City
              </label>
              <input
                type="text"
                value={settings?.address?.city || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings?.address, city: e.target.value },
                  })
                }
                placeholder="Kochi"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                State
              </label>
              <input
                type="text"
                value={settings?.address?.state || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings?.address, state: e.target.value },
                  })
                }
                placeholder="Kerala"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Postal Code
              </label>
              <input
                type="text"
                value={settings?.address?.postalCode || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: {
                      ...settings?.address,
                      postalCode: e.target.value,
                    },
                  })
                }
                placeholder="682002"
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#4E4438] mb-1">
                Country
              </label>
              <input
                type="text"
                value={settings?.address?.country || "India"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    address: { ...settings?.address, country: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-[#4E4438] mb-1">
              Full Postal Display String
            </label>
            <input
              type="text"
              value={settings?.address?.fullAddress || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  address: {
                    ...settings?.address,
                    fullAddress: e.target.value,
                  },
                })
              }
              placeholder="14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002, India."
              className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#4E4438] mb-1">
              Google Maps Direction URL
            </label>
            <input
              type="url"
              value={settings?.address?.googleMapsUrl || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  address: {
                    ...settings?.address,
                    googleMapsUrl: e.target.value,
                  },
                })
              }
              placeholder="https://maps.google.com/?q=..."
              className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#4E4438] mb-1">
              Write Review URL
            </label>
            <input
              type="url"
              value={settings?.address?.writeReviewUrl || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  address: {
                    ...settings?.address,
                    writeReviewUrl: e.target.value,
                  },
                })
              }
              placeholder="https://search.google.com/..."
              className="w-full p-2.5 rounded-lg border border-[#D5C9B3]"
            />
          </div>
        </div>

        {/* Individual 7-Day Business Hours (Requirement 16) */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-[#EAE3D2] gap-2">
            <h2 className="font-serif font-bold text-sm text-[#1D3124] flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              <span>Independent 7-Day Operating Hours</span>
            </h2>
            <span className="text-[11px] text-[#8A7B6A]">
              Toggle days open/closed and configure daily timings
            </span>
          </div>

          <div className="space-y-3">
            {DAYS.map((day) => {
              const dayData = settings?.businessHours?.[day.key] || {
                isOpen: day.key !== "sunday",
                openingTime: "10:00 AM",
                closingTime: "06:00 PM",
              };

              return (
                <div
                  key={day.key}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    dayData.isOpen
                      ? "bg-[#FAF8F5] border-[#EAE3D2]"
                      : "bg-stone-50 border-stone-200 opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-3 w-40">
                    <input
                      type="checkbox"
                      id={`day-${day.key}`}
                      checked={Boolean(dayData.isOpen)}
                      onChange={(e) =>
                        handleDayChange(day.key, "isOpen", e.target.checked)
                      }
                      className="w-4 h-4 rounded text-[#1D3124] focus:ring-[#1D3124]"
                    />
                    <label
                      htmlFor={`day-${day.key}`}
                      className="font-semibold text-xs text-[#2C241D] cursor-pointer"
                    >
                      {day.label}
                    </label>
                  </div>

                  {dayData.isOpen ? (
                    <div className="flex items-center gap-2 flex-1 max-w-sm">
                      <div className="flex-1">
                        <label className="text-[10px] text-[#8A7B6A] block mb-0.5">
                          Opens
                        </label>
                        <input
                          type="text"
                          required={dayData.isOpen}
                          value={dayData.openingTime || ""}
                          onChange={(e) =>
                            handleDayChange(
                              day.key,
                              "openingTime",
                              e.target.value,
                            )
                          }
                          placeholder="10:00 AM"
                          className="w-full p-2 rounded-lg border border-[#D5C9B3] text-xs bg-white"
                        />
                      </div>
                      <span className="text-stone-400 mt-4">–</span>
                      <div className="flex-1">
                        <label className="text-[10px] text-[#8A7B6A] block mb-0.5">
                          Closes
                        </label>
                        <input
                          type="text"
                          required={dayData.isOpen}
                          value={dayData.closingTime || ""}
                          onChange={(e) =>
                            handleDayChange(
                              day.key,
                              "closingTime",
                              e.target.value,
                            )
                          }
                          placeholder="06:00 PM"
                          className="w-full p-2 rounded-lg border border-[#D5C9B3] text-xs bg-white"
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-stone-500 font-semibold text-xs italic py-2">
                      Closed on {day.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Button in Footer */}
        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {saving ? "Updating Settings..." : "Save All Business Settings"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
