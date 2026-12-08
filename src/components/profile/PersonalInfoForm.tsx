import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Pencil, Save, X, Loader2 } from 'lucide-react';

const PersonalInfoForm: React.FC = () => {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ nom: '', prenoms: '', telephone: '', email: '' });

  const reset = () => profile && setForm({
    nom: profile.nom ?? '', prenoms: profile.prenoms ?? '',
    telephone: profile.telephone ?? '', email: profile.email ?? '',
  });
  useEffect(reset, [profile]);

  if (!profile) return null;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    const data = {
      nom: form.nom.trim(), prenoms: form.prenoms.trim(),
      telephone: form.telephone.trim(), email: form.email.trim().toLowerCase(),
    };
    if (!data.nom || !data.prenoms || !data.telephone || !data.email) {
      toast.error('Tous les champs sont obligatoires.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      toast.error('Adresse email invalide.');
      return;
    }
    if (!/^\+?[0-9 ]{8,15}$/.test(data.telephone)) {
      toast.error('Numéro de téléphone invalide.');
      return;
    }
    setSaving(true);
    const emailChanged = data.email !== (profile.email ?? '').toLowerCase();
    if (emailChanged) {
      const { error } = await supabase.auth.updateUser({ email: data.email });
      if (error) {
        setSaving(false);
        toast.error("Impossible de changer l'email : " + error.message);
        return;
      }
    }
    const ok = await updateProfile(data);
    setSaving(false);
    if (ok) {
      setEditing(false);
      toast.success(emailChanged
        ? 'Informations enregistrées. Confirmez votre nouvel email via le lien reçu.'
        : 'Informations enregistrées avec succès.');
    } else {
      toast.error("L'enregistrement a échoué. Réessayez.");
    }
  };

  const fields: { k: keyof typeof form; label: string; type: string }[] = [
    { k: 'nom', label: 'Nom', type: 'text' },
    { k: 'prenoms', label: 'Prénoms', type: 'text' },
    { k: 'telephone', label: 'Téléphone', type: 'tel' },
    { k: 'email', label: 'Email', type: 'email' },
  ];

  return (
    <Card className="shadow-card">
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">Mes informations personnelles</CardTitle>
        {!editing && (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil size={16} className="mr-1" /> Modifier
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map(({ k, label, type }) => (
          <div key={k} className="space-y-1">
            <Label htmlFor={`pi-${k}`}>{label}</Label>
            <Input id={`pi-${k}`} type={type} value={form[k]} onChange={set(k)}
              disabled={!editing || saving} maxLength={k === 'email' ? 255 : 80} />
          </div>
        ))}
        {editing && (
          <div className="flex gap-2 pt-2">
            <Button className="flex-1" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 size={16} className="mr-1 animate-spin" /> : <Save size={16} className="mr-1" />}
              Enregistrer
            </Button>
            <Button variant="outline" onClick={() => { reset(); setEditing(false); }} disabled={saving}>
              <X size={16} className="mr-1" /> Annuler
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalInfoForm;
