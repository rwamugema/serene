"use client";

import { useState, useEffect, useRef } from "react";
import { Icon } from "@iconify/react";
import { Modal } from "./Modal";
import { FormInput } from "./FormInput";
import { MultiSelectInput } from "./MultiSelectInput";
import { Button } from "./Button";
import { authFetch, uploadImages } from "@/lib/api";

interface Service {
  id: string;
  name: string;
}

interface CreateProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  token: string;
}

interface FormState {
  name: string;
  serviceId: string;
  description: string;
  price: string;
  hasVariants: boolean;
  variants: string[];
  requiresMeasurements: boolean;
  measurementLabels: string[];
  allowCustomRequests: boolean;
}

const defaultForm: FormState = {
  name: "",
  serviceId: "",
  description: "",
  price: "",
  hasVariants: false,
  variants: [],
  requiresMeasurements: false,
  measurementLabels: [],
  allowCustomRequests: false,
};

const MAX_IMAGES = 5;

export function CreateProductModal({ isOpen, onClose, onSuccess, token }: CreateProductModalProps) {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(defaultForm);
      setImagePreviews([]);
      setSelectedFiles([]);
      setError(null);
      setFieldErrors({});
    }
  }, [isOpen]);

  // Fetch services
  useEffect(() => {
    if (!token) return;
    setServicesLoading(true);
    authFetch("/api/service", token)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Service[]) => setServices(data))
      .catch(() => setServices([]))
      .finally(() => setServicesLoading(false));
  }, [token]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // Image handling
  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    const remaining = MAX_IMAGES - imagePreviews.length;
    if (remaining <= 0) return;
    const toAdd = Array.from(files).slice(0, remaining);
    setSelectedFiles((prev) => [...prev, ...toAdd].slice(0, MAX_IMAGES));
    toAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews((prev) =>
          prev.length < MAX_IMAGES ? [...prev, e.target?.result as string] : prev
        );
      };
      reader.readAsDataURL(file);
    });
    // reset so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) errors.name = "Product name is required.";
    if (!form.serviceId) errors.serviceId = "Please select a service category.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError(null);

    const body: Record<string, unknown> = {
      name: form.name.trim(),
      serviceId: form.serviceId,
    };
    if (form.description.trim()) body.description = form.description.trim();
    if (form.price !== "") body.price = parseFloat(form.price);
    body.hasVariants = form.hasVariants;
    if (form.hasVariants && form.variants.length > 0) body.variants = form.variants;
    body.requiresMeasurements = form.requiresMeasurements;
    if (form.requiresMeasurements && form.measurementLabels.length > 0) {
      body.measurementLabels = form.measurementLabels;
    }
    body.allowCustomRequests = form.allowCustomRequests;

    try {
      // Step 1: upload images if any selected
      if (selectedFiles.length > 0) {
        const imageUrls = await uploadImages(token, selectedFiles);
        body.imageUrls = imageUrls;
      }

      // Step 2: create the product
      const res = await authFetch("/api/product", token, {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data: { message?: string } = await res.json().catch(() => ({}));
        setError(data.message ?? "Failed to create product. Please try again.");
        return;
      }
      onSuccess();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Network error. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Product">
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-4">

        {/* Name */}
        <FormInput
          label="Product Name"
          id="product-name"
          type="text"
          placeholder="e.g. Premium Oak Casket"
          maxLength={100}
          value={form.name}
          onChange={(e) => set("name", (e.target as HTMLInputElement).value)}
          error={fieldErrors.name}
        />

        {/* Service */}
        <FormInput
          as="select"
          label="Service Category"
          id="product-service"
          value={form.serviceId}
          onChange={(e) => set("serviceId", (e.target as HTMLSelectElement).value)}
          error={fieldErrors.serviceId}
        >
          <option value="">
            {servicesLoading ? "Loading categories…" : "Select a category…"}
          </option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </FormInput>

        {/* Description */}
        <FormInput
          as="textarea"
          label="Description"
          id="product-description"
          placeholder="Optional — describe what you offer"
          value={form.description}
          onChange={(e) => set("description", (e.target as HTMLTextAreaElement).value)}
        />

        {/* Price */}
        <FormInput
          label="Price (RWF)"
          id="product-price"
          type="number"
          placeholder="e.g. 150000"
          min={0}
          value={form.price}
          onChange={(e) => set("price", (e.target as HTMLInputElement).value)}
        />

        {/* Images */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#2e2e2e]/60 mb-1.5">
            Product Images <span className="normal-case font-normal text-[#2e2e2e]/40">(up to {MAX_IMAGES})</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {imagePreviews.map((src, i) => (
              <div
                key={i}
                className="relative w-[72px] h-[72px] rounded-lg overflow-hidden border border-[#2e2e2e]/15 group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Remove image ${i + 1}`}
                >
                  <Icon icon="mdi:trash-can-outline" width={18} height={18} className="text-white" aria-hidden="true" />
                </button>
              </div>
            ))}
            {imagePreviews.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-[72px] h-[72px] rounded-lg border-2 border-dashed border-[#2e2e2e]/20 flex flex-col items-center justify-center gap-1 text-[#2e2e2e]/40 hover:border-[#2e2e2e]/40 hover:text-[#2e2e2e]/60 transition-colors"
                aria-label="Add image"
              >
                <Icon icon="mdi:image-plus-outline" width={20} height={20} aria-hidden="true" />
                <span className="text-[10px] font-medium">
                  {imagePreviews.length === 0 ? "Add" : `${imagePreviews.length}/${MAX_IMAGES}`}
                </span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleImageFiles(e.target.files)}
          />
          {imagePreviews.length > 0 && (
            <p className="text-[10px] text-[#2e2e2e]/40 mt-1.5">
              {imagePreviews.length}/{MAX_IMAGES} image{imagePreviews.length !== 1 ? "s" : ""} selected · Images will be uploaded when you save
            </p>
          )}
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-3">

          {/* Has variants */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#2e2e2e] rounded"
              checked={form.hasVariants}
              onChange={(e) => set("hasVariants", e.target.checked)}
            />
            <span className="text-[12px] text-[#2e2e2e]/80 font-medium">Has variants (e.g. sizes, colours)</span>
          </label>

          {form.hasVariants && (
            <MultiSelectInput
              label="Variants"
              id="product-variants"
              values={form.variants}
              onChange={(v) => set("variants", v)}
              placeholder="Type a variant and press Enter…"
            />
          )}

          {/* Requires measurements */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#2e2e2e] rounded"
              checked={form.requiresMeasurements}
              onChange={(e) => set("requiresMeasurements", e.target.checked)}
            />
            <span className="text-[12px] text-[#2e2e2e]/80 font-medium">Requires measurements</span>
          </label>

          {form.requiresMeasurements && (
            <MultiSelectInput
              label="Measurement Labels"
              id="product-measurements"
              values={form.measurementLabels}
              onChange={(v) => set("measurementLabels", v)}
              placeholder="e.g. Height, Weight… press Enter to add"
            />
          )}

          {/* Allow custom requests */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#2e2e2e] rounded"
              checked={form.allowCustomRequests}
              onChange={(e) => set("allowCustomRequests", e.target.checked)}
            />
            <span className="text-[12px] text-[#2e2e2e]/80 font-medium">Allow custom requests from customers</span>
          </label>
        </div>

        {/* Error */}
        {error && (
          <p className="text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="text-[12px] font-medium text-[#2e2e2e]/60 hover:text-[#2e2e2e] transition-colors"
          >
            Cancel
          </button>
          <Button type="submit" isLoading={submitting}>
            Create Product
          </Button>
        </div>
      </form>
    </Modal>
  );
}
