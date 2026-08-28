import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Calendar,
  Share2,
  Download,
  MessageCircle,
  ExternalLink,
} from 'lucide-react';
import type { Profile, Weekend } from '../types';
import { generateWhatsAppSummary } from '../utils/calendar';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  weekends: Weekend[];
  activeProfile: Profile | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  weekends,
  activeProfile,
}) => {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedIcalUrl, setCopiedIcalUrl] = useState(false);

  if (!isOpen) return null;

  const profileName = activeProfile?.name || 'Ich';
  const whatsappSummary = generateWhatsAppSummary(weekends, profileName);
  
  const icalUrl = `${window.location.origin}/api/ical?profileId=${activeProfile?.id || 1}`;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(whatsappSummary);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch (err) {
      console.error('Kopieren fehlgeschlagen:', err);
    }
  };

  const handleCopyIcal = async () => {
    try {
      await navigator.clipboard.writeText(icalUrl);
      setCopiedIcalUrl(true);
      setTimeout(() => setCopiedIcalUrl(false), 2500);
    } catch (err) {
      console.error('Kopieren fehlgeschlagen:', err);
    }
  };

  const handleDownloadIcal = () => {
    window.open(icalUrl, '_blank');
  };

  const handleWhatsAppDirect = () => {
    const encoded = encodeURIComponent(whatsappSummary);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100">
                Wochenenden teilen & synchronisieren
              </h3>
              <p className="text-xs text-zinc-500">
                Profil: {profileName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* WhatsApp Text Preview & Copy */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-500" />
                WhatsApp / Chat Übersicht
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleWhatsAppDirect}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 flex items-center gap-1 transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  Direkt in WhatsApp
                </button>
                <button
                  onClick={handleCopyText}
                  className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1 transition shadow-sm"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedText ? 'Kopiert!' : 'Kopieren'}
                </button>
              </div>
            </div>

            <div className="bg-zinc-100 dark:bg-zinc-950 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed select-all">
              {whatsappSummary}
            </div>
          </div>

          {/* iCal Calendar Sync */}
          <div className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Kalender Synchronisation (Apple / Google / Outlook)
            </label>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Abonniere deinen Kalender oder lade die <code>.ics</code> Datei herunter, um freie Tage in deinem Smartphone-Kalender anzuzeigen.
            </p>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={icalUrl}
                className="flex-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-mono text-zinc-600 dark:text-zinc-300 focus:outline-none select-all truncate"
              />
              <button
                onClick={handleCopyIcal}
                title="URL kopieren"
                className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition"
              >
                {copiedIcalUrl ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={handleDownloadIcal}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 transition shadow-sm"
              >
                <Download className="w-4 h-4" />
                .ics Download
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 border-t border-zinc-100 dark:border-zinc-800 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  );
};
