import { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, Filter, Hammer, HeartHandshake, Home, MapPin, Menu, Paintbrush, Refrigerator, Search, Settings2, ShieldCheck, Sparkles, Star, Wind, Wrench, X, Zap } from "lucide-react";

const icons = { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Clock3, Filter, Hammer, HeartHandshake, Home, MapPin, Menu, Paintbrush, Refrigerator, Search, Settings2, ShieldCheck, Sparkles, Star, Wind, Wrench, X, Zap };

export function Icon({ name, size = 20, className = "", ...props }) {
  const Component = icons[name] || CheckCircle2;
  return <Component aria-hidden="true" focusable="false" size={size} strokeWidth={1.8} className={className} {...props} />;
}

export function IconSlot({ name, size = 20, className = "" }) {
  return <span className={`icon ${className}`}><Icon name={name} size={size} /></span>;
}
