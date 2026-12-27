type CheckboxProps = { label: string; checked: boolean; disabled?: boolean; onCheckedChange: (checked: boolean) => void };

export default function Checkbox({ label, checked, disabled, onCheckedChange }: CheckboxProps) {
  return (
    <label className={`flex items-center gap-3 text-sm font-semibold text-white ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <input className="size-5 shrink-0 accent-indigo-500" type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onCheckedChange(event.target.checked)} />
      {label}
    </label>
  );
}
