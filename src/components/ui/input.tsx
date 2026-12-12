'use client'

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const FIELD_BASE = [
	'text-primary placeholder:text-slate-400 w-full rounded-xl border border-slate-200/85 bg-slate-50/90 text-sm shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] transition-all outline-none',
	'hover:border-slate-300/90 hover:bg-slate-100/70',
	'focus:border-brand focus:ring-brand/15 focus:bg-white focus:ring-3',
	'disabled:cursor-not-allowed disabled:bg-slate-100/80 disabled:opacity-60'
]

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
	return <input ref={ref} className={cn(FIELD_BASE, 'px-3.5 py-2', className)} {...props} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
	return <textarea ref={ref} className={cn(FIELD_BASE, 'block resize-none px-3.5 py-2.5', className)} {...props} />
})
