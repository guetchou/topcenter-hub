
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRef, useState } from "react";
import api from "@/services/api";
import axios from "axios";

export const ContactSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const requestKey = useRef<string>();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(false);
    setError("");

    try {
      requestKey.current ??= crypto.randomUUID();
      await api.post('/contact', { ...formData, request_key: requestKey.current });
      requestKey.current = undefined;

      setSuccess(true);

      setFormData({
        full_name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (failure) {
      setError(axios.isAxiosError(failure) ? failure.response?.data?.message ?? "Envoi indisponible." : "Envoi indisponible.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="formulaire-contact" aria-labelledby="contact-form-title" className="rounded-xl border bg-card p-5 sm:p-6">
      <h2 id="contact-form-title" className="text-xl font-semibold">Écrivez-nous</h2>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1 text-sm font-medium">
            <span>Nom complet</span>
            <Input name="full_name" autoComplete="name" className="min-h-11" maxLength={150} disabled={isSubmitting}
              value={formData.full_name} onChange={e => { requestKey.current = undefined; setFormData({ ...formData, full_name: e.target.value }); }} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Adresse e-mail</span>
            <Input name="email" type="email" autoComplete="email" className="min-h-11" maxLength={254} disabled={isSubmitting}
              value={formData.email} onChange={e => { requestKey.current = undefined; setFormData({ ...formData, email: e.target.value }); }} required />
          </label>
        </div>
        <label className="block space-y-1 text-sm font-medium">
          <span>Sujet</span>
          <Input name="subject" className="min-h-11" maxLength={200} disabled={isSubmitting}
            value={formData.subject} onChange={e => { requestKey.current = undefined; setFormData({ ...formData, subject: e.target.value }); }} required />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Votre message</span>
          <Textarea name="message" className="min-h-32" maxLength={5000} disabled={isSubmitting}
            value={formData.message} onChange={e => { requestKey.current = undefined; setFormData({ ...formData, message: e.target.value }); }} required />
        </label>
        <div role="status" className="text-sm">{success && 'Message reçu par TopCenter.'}</div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="min-h-11 w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? "Envoi en cours…" : "Envoyer le message"}
        </Button>
      </form>
    </section>
  );
};
