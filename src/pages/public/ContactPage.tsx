import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail, isValidIndianMobile } from '../../utils/validators';

export const ContactPage: React.FC = () => {
  const { settings, addInquiry } = useStoreData();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!isValidIndianMobile(form.mobile))
      next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (form.message.trim().length < 10)
      next.message = 'Please enter a message of at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addInquiry({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });

    setSubmitted(true);
    setForm({ fullName: '', email: '', mobile: '', subject: '', message: '' });
    showToast('Your message has been submitted to our concierge team', 'success');
  };

  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] min-h-screen py-14 lg:py-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">Apiary Concierge</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-3">
            Get in Touch With Us
          </h1>
          <p className="text-sm sm:text-base text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
            Questions about seasonal harvest batches, corporate tasting flights, bulk pantry orders, or existing shipments? Write to us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#4A783D]/15 text-[#4A783D] dark:text-[#8EC37D] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  Inquiry Received
                </h2>
                <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] max-w-md mx-auto">
                  Thank you for writing to {settings.brandName}. Your inquiry has been logged and is now visible inside the Admin Panel → Contact Inquiries queue.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Aarav Mehta"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
                    />
                    {errors.fullName && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-mobile" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      id="contact-mobile"
                      type="tel"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="98250 11223"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
                    />
                    {errors.mobile && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.mobile}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
                  />
                  {errors.email && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Order inquiry, corporate gifting, or batch lab report"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
                  />
                  {errors.subject && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share your requirements or order details..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
                  />
                  {errors.message && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.message}</p>}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </div>

          {/* Company Information & Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-7 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Apiary Headquarters
              </h2>
              <ul className="space-y-4 text-sm text-[#52664D] dark:text-[#A8BC9F]">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#4A783D] dark:text-[#8EC37D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E5126] dark:text-[#EEF4E9]">Address</p>
                    <p>{settings.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#4A783D] dark:text-[#8EC37D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E5126] dark:text-[#EEF4E9]">Phone</p>
                    <p className="tabular-nums">{settings.supportPhone}</p>
                    <p className="text-xs mt-0.5">Mon – Sat, 9:30 AM to 6:30 PM IST</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#4A783D] dark:text-[#8EC37D] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#2E5126] dark:text-[#EEF4E9]">Email</p>
                    <p>{settings.supportEmail}</p>
                  </div>
                </li>
              </ul>

              <div className="pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 flex items-center gap-4 text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9]">
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-[#4A783D] dark:hover:text-[#8EC37D]">
                  Instagram
                </a>
                <span>·</span>
                <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-[#4A783D] dark:hover:text-[#8EC37D]">
                  Facebook
                </a>
                <span>·</span>
                <a href={settings.youtubeUrl} target="_blank" rel="noreferrer" className="hover:text-[#4A783D] dark:hover:text-[#8EC37D]">
                  YouTube
                </a>
              </div>
            </div>

            {/* Clean Stylized Botanical Map Placeholder */}
            <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl overflow-hidden">
              <div className="relative h-56 bg-[#EAF0E4] dark:bg-[#1C2F18] flex flex-col items-center justify-center p-6 text-center">
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full opacity-25"
                  viewBox="0 0 400 220"
                  fill="none"
                >
                  <path d="M0 60 L400 110 M0 160 L400 95 M120 0 L150 220 M280 0 L245 220" stroke="#4A783D" strokeWidth="1.5" />
                  <circle cx="200" cy="110" r="36" stroke="#2E5126" strokeWidth="1.2" strokeDasharray="4 4" />
                </svg>
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#2E5126] dark:bg-[#4A783D] text-[#EEF4E9] flex items-center justify-center mb-2 shadow-sm">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                    Natural Store Tasting Room · Ahmedabad
                  </p>
                  <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-1 max-w-xs">
                    Google Maps Embed Placeholder — ready for your production Maps embed key in Phase 5 deployment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
