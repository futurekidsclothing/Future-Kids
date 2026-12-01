import React from 'react';
import { StoreSocialLinks } from '../data/products';
import { TikTokLogo, InstagramLogo, FacebookLogo } from './SocialIcons';
import { ExternalLink, Sparkles } from 'lucide-react';

interface SocialLinksBarProps {
  socialLinks: StoreSocialLinks;
  variant?: 'header' | 'banner' | 'footer' | 'card';
  className?: string;
}

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({
  socialLinks,
  variant = 'header',
  className = '',
}) => {
  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-1.5 ${className}`}>
        <a
          href={socialLinks.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-3 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.03]"
          title="Follow Future Kids on TikTok"
        >
          <TikTokLogo className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">TikTok</span>
        </a>
        <a
          href={socialLinks.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.03]"
          title="Follow Future Kids on Instagram"
        >
          <InstagramLogo className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Instagram</span>
        </a>
        <a
          href={socialLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-3 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.03]"
          title="Follow Future Kids on Facebook"
        >
          <FacebookLogo className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Facebook</span>
        </a>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider mr-1">
          Follow Us:
        </span>
        <a
          href={socialLinks.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
        >
          <TikTokLogo className="w-3.5 h-3.5" />
          <span>TikTok</span>
        </a>
        <a
          href={socialLinks.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 hover:opacity-90 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
        >
          <InstagramLogo className="w-3.5 h-3.5" />
          <span>Instagram</span>
        </a>
        <a
          href={socialLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1 rounded-lg bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
        >
          <FacebookLogo className="w-3.5 h-3.5" />
          <span>Facebook</span>
        </a>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 ${className}`}>
        {/* TikTok Card */}
        <a
          href={socialLinks.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          className="group p-4 rounded-2xl bg-black text-white flex items-center justify-between shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5 border border-zinc-800"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <TikTokLogo className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">TikTok</p>
              <p className="text-sm font-bold text-white leading-tight">@futurekidsjlm</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">Kids wear reels & videos</p>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
        </a>

        {/* Instagram Card */}
        <a
          href={socialLinks.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="group p-4 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-between shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <InstagramLogo className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-100">Instagram</p>
              <p className="text-sm font-bold text-white leading-tight">@futurebrandpakistan</p>
              <p className="text-[11px] text-rose-100 mt-0.5">Daily outfits & catalog</p>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
        </a>

        {/* Facebook Card */}
        <a
          href={socialLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="group p-4 rounded-2xl bg-[#1877F2] text-white flex items-center justify-between shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <FacebookLogo className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-100">Facebook</p>
              <p className="text-sm font-bold text-white leading-tight">@futurebrandpakistan</p>
              <p className="text-[11px] text-blue-100 mt-0.5">Reviews & community</p>
            </div>
          </div>
          <ExternalLink className="w-4 h-4 text-blue-200 group-hover:text-white transition-colors" />
        </a>
      </div>
    );
  }

  // Footer variant
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#E09F3E]" />
        <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
          Follow Future Kids on Social Media
        </h4>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={socialLinks.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[38px] px-3.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02]"
        >
          <TikTokLogo className="w-4 h-4" />
          <span>TikTok</span>
        </a>
        <a
          href={socialLinks.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[38px] px-3.5 py-2 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 hover:opacity-95 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02]"
        >
          <InstagramLogo className="w-4 h-4" />
          <span>Instagram</span>
        </a>
        <a
          href={socialLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02]"
        >
          <FacebookLogo className="w-4 h-4" />
          <span>Facebook</span>
        </a>
      </div>
    </div>
  );
};
