import React from "react";
import type { Metadata } from "next";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { getServerSettings } from "@/lib/serverSettings";

export const metadata: Metadata = {
  title: "Privacy Policy | New Leaf Interiors Kochi",
  description:
    "Privacy Policy of New Leaf Interiors. How we protect your personal information and project details.",
};

export const revalidate = 60;

export default async function PrivacyPolicyPage() {
  const settings = await getServerSettings();

  const businessName = settings?.businessName || "New Leaf Interiors";
  const fullAddress =
    settings?.address?.fullAddress ||
    [
      settings?.address?.street || settings?.address?.line1,
      settings?.address?.area,
      settings?.address?.city,
      settings?.address?.state,
      settings?.address?.postalCode,
    ]
      .filter(Boolean)
      .join(", ") ||
    "14/1284, Augustus Cyril Line, Nazareth, Kochi, Kerala 682002";
  const phone = settings?.phoneNumber || settings?.phone || "+91 95448 10427";

  return (
    <div className="pt-28 pb-16 bg-warmIvory min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Transparency"
          title="Privacy Policy"
          subtitle="Our commitment to safeguarding your personal data and project confidentiality."
        />

        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-borderCream shadow-subtle space-y-8 text-sm sm:text-base text-mutedTaupe leading-relaxed font-light mt-10">
          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you submit an enquiry through our website or contact us via
              WhatsApp/phone, we collect basic contact details including your
              name, phone number, email address, property location, and
              information regarding your interior requirements.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
              2. How We Use Your Information
            </h2>
            <p>
              Your information is exclusively used by the {businessName} design
              team to:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 mt-2">
              <li>Respond to your interior design and quotation enquiries.</li>
              <li>Schedule on-site assessments and studio consultations.</li>
              <li>
                Coordinate material samples, 3D visualizations, and project
                timelines.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
              3. Client Privacy & Portfolio Photography
            </h2>
            <p>
              We deeply respect homeowner privacy. Interior photographs of
              completed projects are published only with client consent.
              Homeowners may choose to keep their names private, in which case
              projects are identified solely by property type and location.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
              4. No Third-Party Data Selling
            </h2>
            <p>
              We do not sell, rent, or trade your personal data to marketing
              agencies or external third parties. All enquiry submissions are
              securely stored in our encrypted database.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal mb-2">
              5. Contacting Us
            </h2>
            <p>
              For any questions regarding this Privacy Policy or your personal
              information, please reach out to us at:
            </p>
            <p className="mt-2 text-charcoal font-medium">
              {businessName}
              <br />
              {fullAddress}
              <br />
              Phone: {phone}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
