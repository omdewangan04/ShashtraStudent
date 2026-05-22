'use client';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { User, Camera, Lock, BookOpen, HelpCircle, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getInitials } from '@/lib/utils';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'terms', label: 'Terms', icon: FileText },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

export default function AccountPage() {
  const { user, updateUser } = useAuthStore();
  const [tab, setTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [saving, setSaving] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('mobile', mobile);
      const { data } = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        updateUser(data.user);
        toast.success('Profile updated successfully');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('profileImage', file);
      const { data } = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        updateUser(data.user);
        toast.success('Profile image updated');
      }
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setImageUploading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) return toast.error('Passwords do not match');
    if (newPwd.length < 6) return toast.error('Password must be at least 6 characters');
    setChangingPwd(true);
    try {
      await api.put('/auth/change-password', { currentPassword: currentPwd, newPassword: newPwd });
      toast.success('Password changed successfully');
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold">Account</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your profile and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="md:w-48 flex-shrink-0">
          <nav className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  tab === id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 bg-card border border-border rounded-2xl p-6">
          {tab === 'profile' && (
            <div>
              <h2 className="font-semibold text-lg mb-6">Profile Information</h2>
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl gradient-brand flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                    ) : user ? getInitials(user.name) : '?'}
                  </div>
                  <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                    {imageUploading ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Camera className="w-3.5 h-3.5 text-white" />}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
                  </label>
                </div>
                <div>
                  <h3 className="font-semibold">{user?.name}</h3>
                  <p className="text-muted-foreground text-sm">{user?.email}</p>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize mt-1 inline-block">{user?.role}</span>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Full Name</label>
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email Address</label>
                  <input value={user?.email || ''} disabled className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm opacity-60 cursor-not-allowed" />
                  <p className="text-xs text-muted-foreground mt-1">Email cannot be changed. Contact admin.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Mobile Number</label>
                  <input
                    value={mobile}
                    onChange={e => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors font-medium text-sm"
                >
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {tab === 'security' && (
            <div>
              <h2 className="font-semibold text-lg mb-6">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                {[
                  { label: 'Current Password', value: currentPwd, setter: setCurrentPwd },
                  { label: 'New Password', value: newPwd, setter: setNewPwd },
                  { label: 'Confirm New Password', value: confirmPwd, setter: setConfirmPwd },
                ].map(({ label, value, setter }) => (
                  <div key={label}>
                    <label className="block text-sm font-medium mb-1.5">{label}</label>
                    <input
                      type="password"
                      value={value}
                      onChange={e => setter(e.target.value)}
                      className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={changingPwd}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-colors font-medium text-sm"
                >
                  {changingPwd ? <><Loader2 className="w-4 h-4 animate-spin" />Changing...</> : 'Change Password'}
                </button>
              </form>
            </div>
          )}

          {tab === 'courses' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">Enrolled Courses</h2>
              {user?.enrolledCourses?.length === 0 ? (
                <p className="text-muted-foreground text-sm">No courses enrolled yet.</p>
              ) : (
                <div className="space-y-2">
                  {(user?.enrolledCourses as any[])?.map((c: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                      <BookOpen className="w-5 h-5 text-primary" />
                      <span className="text-sm font-medium">{typeof c === 'string' ? c : c.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'terms' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">Terms & Conditions</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground space-y-3">
                <p>By using the Shashtra Learning Platform, you agree to the following terms:</p>
                <h4 className="font-semibold text-foreground">1. Account Usage</h4>
                <p>Your account is created and managed by your organization administrator. You are responsible for maintaining the confidentiality of your login credentials.</p>
                <h4 className="font-semibold text-foreground">2. Content Access</h4>
                <p>Course content is for personal learning purposes only. Redistribution or reproduction of course materials is strictly prohibited.</p>
                <h4 className="font-semibold text-foreground">3. Progress & Assessments</h4>
                <p>Quiz results and progress are tracked and may be reviewed by your organization. Impersonation during assessments is grounds for account suspension.</p>
                <h4 className="font-semibold text-foreground">4. Privacy</h4>
                <p>We collect learning analytics data to improve your experience and provide insights to your organization. This data is handled in accordance with applicable privacy laws.</p>
              </div>
            </div>
          )}

          {tab === 'help' && (
            <div>
              <h2 className="font-semibold text-lg mb-4">Help & Support</h2>
              <div className="space-y-4">
                {[
                  { q: 'How do I access a course?', a: 'Go to "My Courses" from the sidebar to see all your enrolled courses. Click "Start Course" or "Continue Learning" to begin.' },
                  { q: 'What happens if I fail a quiz?', a: `You can retry the quiz up to the maximum attempts allowed. Check the quiz details for the number of allowed attempts.` },
                  { q: 'Can I download course materials?', a: 'PDF materials can be downloaded from the lesson viewer. Click the download button on PDF lessons.' },
                  { q: 'How do I contact support?', a: 'Reach out to your admin or email support@shashtra.com for assistance.' },
                ].map(({ q, a }) => (
                  <div key={q} className="bg-muted rounded-xl p-4">
                    <p className="font-medium text-sm mb-1">{q}</p>
                    <p className="text-muted-foreground text-sm">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
