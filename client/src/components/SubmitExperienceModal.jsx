import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { API_BASE } from '../api';

export default function SubmitExperienceModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState({
    companyName: '',
    batchYear: new Date().getFullYear(),
    department: 'CSE',
    jobRole: '',
    driveUrl: '',
    authorName: '',
    isAnonymous: true,
    website: '', // Honeypot field
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        batchYear: Number(form.batchYear),
        department: [form.department],
      };

      const res = await fetch(`${API_BASE}/api/experiences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit experience.');
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
          <h2 className="text-lg font-semibold text-slate-900">Share Placement Experience</h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Hidden honeypot */}
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="submit-company" className="block text-xs font-medium text-slate-700">
                Company Name *
              </label>
              <input
                id="submit-company"
                name="companyName"
                required
                type="text"
                placeholder="e.g. Zoho, TCS, Amazon"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>
            <div>
              <label htmlFor="submit-role" className="block text-xs font-medium text-slate-700">
                Job Role *
              </label>
              <input
                id="submit-role"
                name="jobRole"
                required
                type="text"
                placeholder="e.g. SDE Intern / Full Time"
                value={form.jobRole}
                onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="submit-batch" className="block text-xs font-medium text-slate-700">
                Batch Year *
              </label>
              <input
                id="submit-batch"
                name="batchYear"
                required
                type="number"
                min="2018"
                max="2028"
                value={form.batchYear}
                onChange={(e) => setForm({ ...form, batchYear: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            </div>
            <div>
              <label htmlFor="submit-dept" className="block text-xs font-medium text-slate-700">
                Department
              </label>
              <select
                id="submit-dept"
                name="department"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              >
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
                <option value="All">All</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="submit-url" className="block text-xs font-medium text-slate-700">
              Google Drive Link (PDF, Doc, Sheet, or Folder) *
            </label>
            <input
              id="submit-url"
              name="driveUrl"
              required
              type="url"
              placeholder="https://drive.google.com/file/d/.../view"
              value={form.driveUrl}
              onChange={(e) => setForm({ ...form, driveUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
            />
            <p className="mt-1 text-xs text-indigo-600">
              Reminder: Set Drive sharing to &ldquo;Anyone with the link can view&rdquo;.
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={form.isAnonymous}
                onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
              />
              Post anonymously
            </label>
            {!form.isAnonymous && (
              <input
                type="text"
                placeholder="Your Name"
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
              />
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
