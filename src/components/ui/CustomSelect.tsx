import { useState, useRef, useEffect } from "react";
import { FaChevronDown, FaCheck } from "react-icons/fa";

export interface CustomSelectOption<T extends string = string> {
  value: T;
  label: string;
  dotColor?: string;
  description?: string;
}

export interface CustomSelectProps<T extends string = string> {
  label?: string;
  labelClassName?: string;
  value: T;
  onChange: (value: T) => void;
  options: CustomSelectOption<T>[];
  placeholder?: string;
  colorScheme?: "pink" | "cyan" | "amber";
  size?: "default" | "sm";
  className?: string;
  buttonClassName?: string;
  error?: string;
  disabled?: boolean;
}

export function CustomSelect<T extends string = string>({
  label,
  labelClassName = "block text-zinc-400 mb-1 font-medium",
  value,
  onChange,
  options,
  placeholder = "Selecciona una opción",
  colorScheme = "pink",
  size = "default",
  className = "",
  buttonClassName = "",
  error,
  disabled = false,
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const isPink = colorScheme === "pink";
  const isAmber = colorScheme === "amber";

  const activeBorderAndShadow = isAmber
    ? "border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.35)]"
    : isPink
      ? "border-neon-pink shadow-[0_0_12px_rgba(255,42,119,0.3)]"
      : "border-neon-cyan shadow-[0_0_12px_rgba(0,229,255,0.3)]";

  const activeChevronColor = isAmber
    ? "text-amber-400"
    : isPink
      ? "text-neon-pink"
      : "text-neon-cyan";
  const selectedItemClasses = isAmber
    ? "bg-amber-500/20 text-amber-300 font-semibold"
    : isPink
      ? "bg-neon-pink/20 text-neon-pink font-semibold"
      : "bg-neon-cyan/20 text-neon-cyan font-semibold";
  const checkIconColor = isAmber
    ? "text-amber-400"
    : isPink
      ? "text-neon-pink"
      : "text-neon-cyan";
  const defaultDotColor = isAmber
    ? "bg-amber-400"
    : isPink
      ? "bg-neon-pink"
      : "bg-neon-cyan";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const paddingClass = size === "sm" ? "px-3 py-2" : "px-4 py-3";

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && <label className={labelClassName}>{label}</label>}

      {/* Botón Trigger del Dropdown */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full ${paddingClass} rounded-lg bg-surface-elevated/80 border text-zinc-100 text-sm outline-none transition-all flex items-center justify-between cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${
          isOpen
            ? activeBorderAndShadow
            : "border-white/10 hover:border-white/25"
        } ${buttonClassName}`}
      >
        <span className="font-medium text-white flex items-center gap-2 truncate">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              selectedOption?.dotColor || defaultDotColor
            }`}
          />
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <FaChevronDown
          className={`text-xs text-zinc-400 transition-transform duration-200 shrink-0 ml-2 ${
            isOpen ? `rotate-180 ${activeChevronColor}` : ""
          }`}
        />
      </button>

      {/* Menú Desplegable */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 py-1.5 rounded-lg bg-surface-elevated/95 backdrop-blur-md border border-surface-border shadow-2xl z-50 overflow-hidden animate-in fade-in duration-150">
          <ul
            role="listbox"
            className="flex flex-col gap-0.5 px-1 max-h-60 overflow-y-auto"
          >
            {options.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? selectedItemClasses
                        : "text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {opt.dotColor ? (
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${opt.dotColor}`}
                        />
                      ) : (
                        <span
                          className={`text-xs opacity-70 ${
                            isSelected
                              ? isAmber
                                ? "text-amber-400"
                                : isPink
                                  ? "text-neon-pink"
                                  : "text-neon-cyan"
                              : "text-zinc-500"
                          }`}
                        />
                      )}
                      <span>{opt.label}</span>
                    </span>
                    {isSelected && (
                      <FaCheck
                        className={`text-xs shrink-0 ml-2 ${checkIconColor}`}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}
