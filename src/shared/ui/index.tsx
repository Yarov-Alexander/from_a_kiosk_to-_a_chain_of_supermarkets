import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

export const field = 'max-w-full rounded-lg border border-line bg-card px-2.5 py-[7px]';

export function Button({ primary, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return <button type="button" {...p} className={`${field} cursor-pointer disabled:cursor-default disabled:opacity-45 ${primary ? '!border-acc !bg-acc text-white' : ''} ${className}`} />;
}
export const NumberInput = (p: InputHTMLAttributes<HTMLInputElement>) => <input type="number" {...p} className={`${field} w-[76px]`} />;
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <section className={`min-w-0 rounded-[14px] bg-card p-3 ${className}`}>{children}</section>;
export const Row = ({ children }: { children: ReactNode }) => <div className="my-2 flex flex-wrap items-center gap-2">{children}</div>;

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(960px,96vw)] rounded-[14px] bg-card p-3.5 text-ink backdrop:bg-black/60">
      <Row><b>{title}</b><Button className="ml-auto" onClick={onClose}>Закрыть</Button></Row>
      {children}
    </dialog>
  );
}
