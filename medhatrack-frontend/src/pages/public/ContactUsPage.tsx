import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Loader2,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import {
  cardRevealVariants,
  MOTION_TRANSITIONS,
  staggerContainerVariants,
} from '../../utils/motion';

const CONTACT_INFO = {
  supportEmail: 'support@medhatrack.edu',
  whatsappDisplay: '+880 1700-000000',
  whatsappDigits: '8801700000000',
};

const WEB3FORMS_ENABLED = import.meta.env.VITE_ENABLE_WEB3FORMS === 'true';
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export const ContactUsPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);

  const [status, setStatus] = useState<SubmitState>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.supportEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (botcheck) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setStatus('error');
      setFeedback('Please fill in your name, email address, and message.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    if (!WEB3FORMS_ENABLED) {
      await new Promise((resolve) => setTimeout(resolve, 420));
      setStatus('success');
      setFeedback(
        'Message validated (Round 1 static mode — set VITE_ENABLE_WEB3FORMS=true with your Web3Forms key in .env.local to send live emails).'
      );
      setName('');
      setEmail('');
      setMessage('');
      return;
    }

    if (!WEB3FORMS_ACCESS_KEY) {
      setStatus('error');
      setFeedback(
        'Missing VITE_WEB3FORMS_ACCESS_KEY in .env.local. Add your Web3Forms public access key to send live emails.'
      );
      return;
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `[MedhaTrack Contact] New message from ${cleanName}`,
          from_name: 'MedhaTrack Contact Portal',
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          botcheck: false,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setStatus('success');
        setFeedback("Message sent via Web3Forms. We'll reply to your email shortly.");
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setStatus('error');
        setFeedback(
          data.message || 'Unable to send message right now. Please try WhatsApp.'
        );
      }
    } catch {
      setStatus('error');
      setFeedback(
        'Network error while contacting Web3Forms. You can also reach us via WhatsApp.'
      );
    }
  };

  const whatsappUrl = `https://wa.me/${CONTACT_INFO.whatsappDigits}?text=${encodeURIComponent(
    message.trim()
      ? `Hello MedhaTrack Team,\nName: ${name.trim() || 'Visitor'}\nEmail: ${email.trim() || 'N/A'}\n\n${message.trim()}`
      : 'Hello MedhaTrack Team, I would like to start a conversation.'
  )}`;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="sticky top-0 z-30 border-b border-borderSubtle/80 bg-white/75 dark:bg-surface/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 fluid-interactive hover:opacity-90">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-ink">
              MedhaTrack
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted hover:text-ink px-3 py-2 rounded-xl hover:bg-elevated fluid-interactive"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <motion.section
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          {/* Left Column */}
          <motion.div
            variants={cardRevealVariants}
            className="lg:col-span-5 space-y-6 lg:pt-2 transform-gpu"
          >
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-muted">
              SEND A NOTE
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.06] text-ink">
              Start a
              <span className="block text-emerald-600 dark:text-[#C6F432]">
                conversation.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted leading-relaxed max-w-sm">
              Send us a message and we&apos;ll reply by email — or jump straight into WhatsApp for a quick chat.
            </p>

            <div className="pt-4 space-y-3 max-w-sm">
              <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={MOTION_TRANSITIONS.hover}
                className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl glass-panel hover:border-emerald-400 text-sm font-semibold text-ink fluid-interactive transform-gpu"
              >
                <span className="inline-flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>WhatsApp • {CONTACT_INFO.whatsappDisplay}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-muted" />
              </motion.a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl glass-panel hover:border-blue-400 text-sm text-muted hover:text-ink fluid-interactive transform-gpu"
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="font-mono text-xs truncate">
                    {CONTACT_INFO.supportEmail}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 ml-2">
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </span>
              </button>

              <p className="text-[11px] font-mono text-muted/85 pt-1">
                {WEB3FORMS_ENABLED
                  ? 'Email relay: Web3Forms Active'
                  : 'Email relay: Web3Forms Ready (Round 1 Static Preview)'}
              </p>
            </div>
          </motion.div>

          {/* Right Column: Web3Forms Form */}
          <motion.form
            variants={cardRevealVariants}
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 glass-panel p-6 sm:p-8 space-y-6 transform-gpu"
          >
            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <label className="block space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
                NAME
              </span>
              <input
                type="text"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3.5 rounded-xl bg-elevated/90 dark:bg-[#111512] border border-borderSubtle dark:border-[#2A2F2B] text-sm text-ink placeholder:text-muted/65 focus:outline-none focus:border-emerald-600 dark:focus:border-[#C6F432] fluid-interactive"
              />
            </label>

            <label className="block space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
                EMAIL
              </span>
              <input
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 rounded-xl bg-elevated/90 dark:bg-[#111512] border border-borderSubtle dark:border-[#2A2F2B] text-sm text-ink placeholder:text-muted/65 focus:outline-none focus:border-emerald-600 dark:focus:border-[#C6F432] fluid-interactive"
              />
            </label>

            <label className="block space-y-2">
              <span className="block text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
                MESSAGE
              </span>
              <textarea
                name="message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What would you like to discuss?"
                className="w-full px-4 py-3.5 rounded-xl bg-elevated/90 dark:bg-[#111512] border border-borderSubtle dark:border-[#2A2F2B] text-sm text-ink placeholder:text-muted/65 focus:outline-none focus:border-emerald-600 dark:focus:border-[#C6F432] resize-y fluid-interactive"
              />
            </label>

            <div className="space-y-4 pt-1">
              <motion.button
                type="submit"
                disabled={status === 'submitting'}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.hover}
                className="inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-xl bg-[#C6F432] hover:bg-[#d2f952] disabled:opacity-60 text-slate-950 text-sm font-bold tracking-tight shadow-sm fluid-interactive transform-gpu"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <span>Send message</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>

              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITIONS.card}
                    className={`rounded-xl px-4 py-3 text-xs border flex items-start gap-2.5 transform-gpu ${
                      status === 'success'
                        ? 'bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-500/10 border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {status === 'success' && (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.form>
        </motion.section>
      </main>
    </div>
  );
};