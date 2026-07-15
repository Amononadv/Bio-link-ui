import {
  Instagram,
  Youtube,
  Music2,
  Mail,
  Twitter,
  Facebook,
  Globe,
  Send,
} from "lucide-react";

// Maps a platform string (from profile.json) to a lucide icon component.
// "tiktok" uses Music2 since lucide has no dedicated TikTok glyph.
export const SOCIAL_ICONS = {
  instagram: Instagram,
  youtube: Youtube,
  tiktok: Music2,
  mail: Mail,
  twitter: Twitter,
  facebook: Facebook,
  telegram: Send,
  website: Globe,
};

export function getSocialIcon(platform) {
  return SOCIAL_ICONS[platform] || Globe;
}
