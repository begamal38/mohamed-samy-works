// The only Lucide icons this site draws. Rebuild with the command in README.md ("Icons") after adding one.
import {
  createIcons, ArrowDownRight, ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Facebook,
  HardHat, Images, Info, Instagram, Layers, LayoutGrid, Lightbulb, Menu, MessageCircle, Newspaper, Play, Ruler,
  ShieldCheck, X, ZoomIn, ZoomOut,
} from 'lucide';

const icons = {
  ArrowDownRight, ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Facebook,
  HardHat, Images, Info, Instagram, Layers, LayoutGrid, Lightbulb, Menu, MessageCircle, Newspaper, Play, Ruler,
  ShieldCheck, X, ZoomIn, ZoomOut,
};

window.lucide = { createIcons: () => createIcons({ icons }) };
