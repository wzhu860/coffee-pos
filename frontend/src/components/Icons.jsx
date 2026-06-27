const iconProps = {
  fill: 'none',
  viewBox: '0 0 24 24',
  stroke: 'currentColor',
  strokeWidth: '1.9',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function IconBase({ className, children }) {
  return (
    <svg className={className} {...iconProps}>
      {children}
    </svg>
  );
}

export function CoffeeMarkIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M7 8h8a3 3 0 0 1 0 6H7z" />
      <path d="M5 8h12v2a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4V8Z" />
      <path d="M6 19h10" />
      <path d="M8 4v3" />
      <path d="M11 3v4" />
      <path d="M14 4v3" />
    </IconBase>
  );
}

export function DashboardIcon(props) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="6" height="6" rx="1.5" />
      <rect x="14" y="4" width="6" height="6" rx="1.5" />
      <rect x="4" y="14" width="6" height="6" rx="1.5" />
      <rect x="14" y="14" width="6" height="6" rx="1.5" />
    </IconBase>
  );
}

export function NewOrderIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M4 5h2l2.2 11.2a1.5 1.5 0 0 0 1.48 1.2h9.1a1.5 1.5 0 0 0 1.46-1.14L22 9H7.1" />
      <path d="M9.5 20a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
      <path d="M18.5 20a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
    </IconBase>
  );
}

export function OrderHistoryIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
      <path d="M9 8h6" />
      <path d="M9 12h6" />
      <path d="M9 16h4" />
    </IconBase>
  );
}

export function DailyReportIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5Z" />
      <path d="M8 16v-4" />
      <path d="M12 16V8" />
      <path d="M16 16v-6" />
    </IconBase>
  );
}

export function MenuIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
      <path d="M7 7V4.5" />
      <path d="M12 12V4.5" />
      <path d="M17 17V4.5" />
    </IconBase>
  );
}

export function UsersIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M16.5 19a4.5 4.5 0 0 0-9 0" />
      <circle cx="12" cy="9" r="3.25" />
      <path d="M4 19a3.5 3.5 0 0 1 3-3.45" />
      <path d="M20 19a3.5 3.5 0 0 0-3-3.45" />
    </IconBase>
  );
}

export function SettingsIcon(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.86l.05.05a2 2 0 1 1-2.83 2.83l-.05-.05A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.04A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.86.34l-.05.05a2 2 0 1 1-2.83-2.83l.05-.05A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.04A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.86l-.05-.05a2 2 0 1 1 2.83-2.83l.05.05A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.04A1.7 1.7 0 0 0 15 4.6c.74 0 1.43-.3 1.94-.82l.05-.05a2 2 0 1 1 2.83 2.83l-.05.05A1.7 1.7 0 0 0 19.4 9c.6 0 1.16.32 1.56 1H21a2 2 0 1 1 0 4h-.04a1.7 1.7 0 0 0-1.56 1Z" />
    </IconBase>
  );
}

export function ChevronRightIcon(props) {
  return (
    <IconBase {...props}>
      <path d="m10 6 6 6-6 6" />
    </IconBase>
  );
}

export function LogoutIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M10 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H10" />
      <path d="M14 12H4" />
      <path d="m16 9 3 3-3 3" />
    </IconBase>
  );
}

export function CloseIcon(props) {
  return (
    <IconBase {...props}>
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </IconBase>
  );
}

export function PlusIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </IconBase>
  );
}

export function MinusIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M5 12h14" />
    </IconBase>
  );
}

export function TrashIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
      <path d="M8 7l.6 12h6.8L16 7" />
    </IconBase>
  );
}

export function ReceiptIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M7 4h10v16l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5V4Z" />
      <path d="M9 8h6" />
      <path d="M9 11h6" />
    </IconBase>
  );
}

export function CashIcon(props) {
  return (
    <IconBase {...props}>
      <rect x="4" y="7" width="16" height="10" rx="2" />
      <path d="M8 12h0.01" />
      <path d="M16 12h0.01" />
    </IconBase>
  );
}

export function CardIcon(props) {
  return (
    <IconBase {...props}>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="M4 10h16" />
    </IconBase>
  );
}

export function SearchIcon(props) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="5.5" />
      <path d="m16 16 4 4" />
    </IconBase>
  );
}

export function FilterIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z" />
    </IconBase>
  );
}

export function EditIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M4 20h4l10-10-4-4-10 10v4Z" />
      <path d="m14 6 4 4" />
    </IconBase>
  );
}

export function PrinterIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M7 8V4h10v4" />
      <rect x="6" y="11" width="12" height="7" rx="2" />
      <path d="M8 14h8" />
    </IconBase>
  );
}

export function TeaIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M7 7h8v4a4 4 0 0 1-4 4H9a2 2 0 0 1-2-2V7Z" />
      <path d="M15 8h2a2 2 0 0 1 0 4h-2" />
      <path d="M8 19h8" />
    </IconBase>
  );
}

export function JuiceIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M8 4h8l-1 15H9L8 4Z" />
      <path d="M10 4.5c0 1 1.1 2 2 2s2-1 2-2" />
    </IconBase>
  );
}

export function CakeIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M5 14h14v6H5z" />
      <path d="M7 14v-2a5 5 0 0 1 10 0v2" />
      <path d="M8 8h0.01M12 6h0.01M16 8h0.01" />
    </IconBase>
  );
}

export function FoodIcon(props) {
  return (
    <IconBase {...props}>
      <path d="M6 4v8" />
      <path d="M10 4v8" />
      <path d="M6 12v8" />
      <path d="M10 12v8" />
      <path d="M17 4v16" />
    </IconBase>
  );
}
