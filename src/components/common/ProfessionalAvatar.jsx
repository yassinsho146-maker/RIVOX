export function ProfessionalAvatar({ name = "RIVOX", className = "" }) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const initials = [words[0]?.[0], words.length > 1 ? words.at(-1)?.[0] : ""].join("").toLocaleUpperCase("fr");
  const tone = [...name].reduce((value, letter) => value + letter.codePointAt(0), 0) % 4;

  return <span className={`avatar professional-avatar ${className}`} data-tone={tone} aria-hidden="true">{initials || "R"}</span>;
}
