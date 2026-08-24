'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type Tab = 'signin' | 'register';
const tabs: Array<{ value: Tab; label: string }> = [{ value: 'signin', label: 'Sign in' }, { value: 'register', label: 'Register' }];

export function AccountForm() {
  const [tab, setTab] = useState<Tab>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) return;
    event.currentTarget.reset();
    setMessage('Demo interface — authentication is not connected.');
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setTab(tabs[nextIndex].value);
    setMessage('');
    tabRefs.current[nextIndex]?.focus();
  }

  const form = <form className="mt-7 space-y-5" onSubmit={submit} noValidate={false}>
    {tab === 'register' ? <label className="block text-sm font-medium">Full name<Input className="mt-2 w-full" name="name" autoComplete="name" required minLength={2} /></label> : null}
    <label className="block text-sm font-medium">Email address<Input className="mt-2 w-full" type="email" name="email" autoComplete="email" required /></label>
    <div className="relative">
      <label className="block text-sm font-medium">Password<Input className="mt-2 w-full pr-12" type={showPassword ? 'text' : 'password'} name="password" autoComplete={tab === 'signin' ? 'current-password' : 'new-password'} required minLength={8} /></label>
      <button type="button" className="absolute right-3 top-8 rounded p-1 text-muted hover:text-ink" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
      <p className="mt-2 text-xs text-muted">Use at least 8 characters.</p>
    </div>
    <Button type="submit" fullWidth>{tab === 'signin' ? 'Sign in' : 'Create demo account'}</Button>
  </form>;

  return (
    <div className="card-brand mx-auto max-w-lg p-5 sm:p-8">
      <div className="grid grid-cols-2 border-b border-border" role="tablist" aria-label="Account action">
        {tabs.map(({ value, label }, index) => <button key={value} ref={(node) => { tabRefs.current[index] = node; }} id={`account-${value}-tab`} type="button" role="tab" aria-controls={`account-${value}-panel`} aria-selected={tab === value} tabIndex={tab === value ? 0 : -1} onKeyDown={(event) => handleTabKeyDown(event, index)} onClick={() => { setTab(value); setMessage(''); }} className={`border-b-2 px-3 py-4 text-sm font-semibold ${tab === value ? 'border-primary text-primary' : 'border-transparent text-muted'}`}>{label}</button>)}
      </div>
      {tabs.map(({ value }) => <div key={value} id={`account-${value}-panel`} role="tabpanel" aria-labelledby={`account-${value}-tab`} hidden={tab !== value}>{tab === value ? form : null}</div>)}
      <p className="mt-5 min-h-6 text-sm text-accent" aria-live="polite">{message}</p>
      <p className="mt-4 border-t border-border pt-5 text-xs leading-5 text-muted">This interface does not transmit, save, or create an account from the information entered.</p>
    </div>
  );
}
