"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { fetchServices, submitEnquiry } from "@/services/api";

const contactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  phone: z
    .string()
    .min(7, "Please provide a valid phone number")
    .max(20, "Phone number is too long"),
  email: z
    .string()
    .email("Please provide a valid email")
    .optional()
    .or(z.literal("")),
  interestedService: z.string().optional(),
  projectLocation: z
    .string()
    .min(2, "Please specify your property location (e.g., Kakkanad, Kochi)")
    .max(150, "Location is too long"),
  message: z
    .string()
    .min(5, "Please share a brief note about your requirements")
    .max(2000, "Message cannot exceed 2000 characters"),
});

type ContactFormInputs = z.infer<typeof contactSchema>;

interface ContactFormProps {
  initialService?: string;
}

export const ContactForm: React.FC<ContactFormProps> = ({ initialService }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [services, setServices] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);

  React.useEffect(() => {
    const loadServices = async () => {
      try {
        const response = await fetchServices();

        setServices(response);
      } catch (error) {
        console.error("Failed to fetch services:", error);
      } finally {
        setIsLoadingServices(false);
      }
    };

    loadServices();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ContactFormInputs>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      interestedService: initialService || "",
    },
  });

  React.useEffect(() => {
    if (initialService && services.length > 0) {
      const exists = services.some(
        (service) => service.name === initialService,
      );

      if (exists) {
        setValue("interestedService", initialService);
      }
    }
  }, [initialService, services, setValue]);

  const onSubmit = async (data: ContactFormInputs) => {
    setIsSubmitting(true);
    setServerError(null);
    try {
      const response = await submitEnquiry(data);
      if (response.success && response.data) {
        setSuccessRef(response.data.referenceNumber);
        reset();
      } else {
        setServerError(
          response.message || "Failed to submit enquiry. Please try again.",
        );
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Network error. Please try again or reach out directly via WhatsApp.";
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div className="bg-white p-8 sm:p-10 rounded-2xl border border-emerald-200 shadow-elevated text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl font-semibold text-charcoal">
          Enquiry Received
        </h3>
        <p className="text-sm text-mutedTaupe max-w-md mx-auto leading-relaxed">
          Thank you for reaching out to New Leaf Interiors. Our design team will
          review your project details and connect with you shortly.
        </p>

        <div className="p-4 bg-cream/50 rounded-xl border border-borderCream max-w-sm mx-auto">
          <span className="text-xs uppercase tracking-widest text-mutedTaupe font-medium">
            Your Reference Number
          </span>
          <p className="font-mono text-lg font-bold text-charcoal mt-1">
            {successRef}
          </p>
        </div>

        <button
          onClick={() => setSuccessRef(null)}
          className="mt-4 px-6 py-2.5 bg-charcoal text-white text-xs uppercase tracking-wider font-semibold rounded-full hover:bg-darkBrown transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white p-8 sm:p-10 rounded-2xl border border-borderCream shadow-elevated space-y-6"
    >
      <div>
        <h3 className="font-serif text-2xl font-medium text-charcoal">
          Start a Conversation
        </h3>
        <p className="text-xs text-mutedTaupe mt-1">
          Tell us about your home and timeline. We will get back to you
          promptly.
        </p>
      </div>

      {serverError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
            Your Name *
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="e.g. Rahul Thomas"
            className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors"
          />
          {errors.name && (
            <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
            Phone Number *
          </label>
          <input
            type="tel"
            {...register("phone")}
            placeholder="+91 98765 43210"
            className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors"
          />
          {errors.phone && (
            <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Email */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
            Email Address{" "}
            <span className="text-mutedTaupe font-normal">(Optional)</span>
          </label>
          <input
            type="email"
            {...register("email")}
            placeholder="you@example.com"
            className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors"
          />
          {errors.email && (
            <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Interested Service */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
            Interested Service
          </label>

          <select
            {...register("interestedService")}
            disabled={isLoadingServices}
            className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors disabled:opacity-60"
          >
            <option value="">
              {isLoadingServices ? "Loading services..." : "Select a Service"}
            </option>

            {services.map((service) => (
              <option key={service._id} value={service.name}>
                {service.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Project Location */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
          Project Location *
        </label>
        <input
          type="text"
          {...register("projectLocation")}
          placeholder="e.g. Kakkanad, Panampilly Nagar, Marine Drive, Kochi"
          className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors"
        />
        {errors.projectLocation && (
          <p className="text-xs text-red-500 mt-1">
            {errors.projectLocation.message}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
          Project Requirements & Scope *
        </label>
        <textarea
          rows={4}
          {...register("message")}
          placeholder="Describe your property (e.g. 3BHK flat, villa renovation), expected move-in timeline, or specific questions..."
          className="w-full px-4 py-3 bg-cream/20 border border-borderCream rounded-xl text-sm text-charcoal focus:outline-none focus:border-terracotta transition-colors resize-none"
        />
        {errors.message && (
          <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-4 bg-terracotta hover:bg-terracotta/90 text-white font-semibold text-xs uppercase tracking-widest rounded-xl transition-all shadow-subtle hover:shadow-elevated flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Sending Enquiry...</span>
          </>
        ) : (
          <>
            <span>Submit Enquiry</span>
            <Send className="w-4 h-4" />
          </>
        )}
      </button>

      <p className="text-[11px] text-mutedTaupe text-center">
        Your information is kept strictly confidential and only used for your
        design consultation.
      </p>
    </form>
  );
};
