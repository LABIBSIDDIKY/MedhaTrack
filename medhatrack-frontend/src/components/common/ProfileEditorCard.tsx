import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { EditableProfileFields, Profile } from '../../types/medhatrack';
import { formatCodeSummary } from '../../utils/idCodes';

interface ProfileEditorCardProps {
  profile: Profile;
  onSave: (updates: EditableProfileFields) => void;
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function getIdFieldLabel(role: Profile['role']): string {
  if (role === 'student') return '13-Digit Student ID';
  if (role === 'teacher') return '7-Digit Teacher Mentor Code';
  return 'Admin Employee ID';
}

function getNoteFieldLabel(role: Profile['role']): { label: string; placeholder: string } {
  if (role === 'student') {
    return { label: 'Study Goal / Focus Area', placeholder: 'e.g., Networking & Systems Design' };
  }
  if (role === 'teacher') {
    return { label: 'Office Room & Consultation Hours', placeholder: 'e.g., Room 402 • Sun & Tue 2:00–4:00 PM' };
  }
  return { label: 'Operational Desk / Department Note', placeholder: 'e.g., Academic Operations • Main Campus' };
}

export const ProfileEditorCard: React.FC<ProfileEditorCardProps> = ({
  profile,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [location, setLocation] = useState(profile.location ?? '');
  const [officeOrStudyNote, setOfficeOrStudyNote] = useState(
    profile.officeOrStudyNote ?? ''
  );
  const [bio, setBio] = useState(profile.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl);

  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const noteMeta = getNoteFieldLabel(profile.role);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setAvatarError('Please select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Profile picture must be 2 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        onSave({ avatarUrl: reader.result });
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(undefined);
    onSave({ avatarUrl: undefined });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      email: email.trim() || profile.email,
      phone: phone.trim(),
      location: location.trim(),
      officeOrStudyNote: officeOrStudyNote.trim(),
      bio: bio.trim(),
      avatarUrl,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-6">
      {/* Avatar & Identity Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-5 border-b border-borderSubtle">
        <div className="flex items-center gap-4">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.fullName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-400/50 shadow-card"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-2xl font-bold text-white shadow-card">
                {profile.initials}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Add or update profile picture"
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg fluid-interactive"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-ink">{profile.fullName}</h2>
            <p className="text-xs text-muted capitalize">
              {profile.role} • {profile.department}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
              >
                {avatarUrl ? 'Update Profile Picture' : 'Add Profile Picture'}
              </button>
              {avatarUrl && (
                <>
                  <span className="text-borderSubtle">•</span>
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </>
              )}
            </div>
            {avatarError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {avatarError}
              </p>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-elevated border border-borderSubtle text-muted self-start sm:self-center">
          <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" />
          JPG, PNG, or WebP (max 2 MB)
        </span>
      </div>

      {/* Locked Institutional Identity Fields */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
          <Lock className="w-3.5 h-3.5 text-amber-500" />
          <span>Locked Identity (Name &amp; ID Cannot Be Modified)</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted">Full Name</span>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-elevated/80 border border-borderSubtle text-sm text-ink/80 cursor-not-allowed">
              <span className="font-semibold">{profile.fullName}</span>
              <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted">
              {getIdFieldLabel(profile.role)}
            </span>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-elevated/80 border border-borderSubtle text-sm text-ink/80 cursor-not-allowed">
              <span className="font-mono font-semibold">{profile.institutionalId}</span>
              <Lock className="w-3.5 h-3.5 text-muted shrink-0" />
            </div>
          </div>
        </div>
        <p className="text-[11px] text-muted">
          Decoded ID: {formatCodeSummary(profile.institutionalId, profile.role)}
        </p>
      </div>

      {/* Editable Personal Information */}
      <div className="space-y-4 pt-3 border-t border-borderSubtle">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Editable Contact &amp; Profile Info
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" /> Email Address
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" /> Phone / WhatsApp
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" /> City / Location
            </span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Dhaka, Bangladesh"
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">{noteMeta.label}</span>
            <input
              type="text"
              value={officeOrStudyNote}
              onChange={(e) => setOfficeOrStudyNote(e.target.value)}
              placeholder={noteMeta.placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted">Short Bio</span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share a brief academic bio..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 resize-y fluid-interactive"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {savedNotice ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Profile updated in Round 1 prototype session.
          </span>
        ) : (
          <span className="text-xs text-muted">
            Avatar and contact updates reflect immediately across your workspace.
          </span>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>
    </form>
  );
};