import type { SiteContent } from '@/stores/config-store'
import { Switch } from '@/components/ui'
import { FEATURE_SWITCHES } from './constants'

interface PreferencesSectionProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function PreferencesSection({ formData, setFormData }: PreferencesSectionProps) {
	return (
		<div className='divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]'>
			{FEATURE_SWITCHES.map(item => (
				<div key={item.key} className='flex items-center justify-between gap-4 px-4 py-3.5'>
					<div className='min-w-0'>
						<div className='text-primary text-sm font-medium'>{item.label}</div>
						<div className='mt-0.5 text-xs text-slate-500'>{item.desc}</div>
					</div>
					<Switch
						checked={Boolean(formData[item.key])}
						onChange={checked => setFormData({ ...formData, [item.key]: checked })}
						size='sm'
						ariaLabel={item.label}
					/>
				</div>
			))}
		</div>
	)
}
