'use client'

import type { SiteContent } from '../../stores/config-store'
import { Input, Textarea } from '@/components/ui/input'

interface SiteMetaFormProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function SiteMetaForm({ formData, setFormData }: SiteMetaFormProps) {
	return (
		<div className='space-y-3'>
			<div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
				<div>
					<label className='text-secondary mb-1.5 block text-xs font-medium'>站点标题</label>
					<Input
						type='text'
						value={formData.meta.title}
						onChange={e => setFormData({ ...formData, meta: { ...formData.meta, title: e.target.value } })}
					/>
				</div>

				<div>
					<label className='text-secondary mb-1.5 block text-xs font-medium'>用户名</label>
					<Input
						type='text'
						value={formData.meta.username || ''}
						onChange={e => setFormData({ ...formData, meta: { ...formData.meta, username: e.target.value } })}
					/>
				</div>
			</div>

			<div>
				<label className='text-secondary mb-1.5 block text-xs font-medium'>站点描述</label>
				<Textarea
					value={formData.meta.description}
					onChange={e => setFormData({ ...formData, meta: { ...formData.meta, description: e.target.value } })}
					rows={3}
				/>
			</div>
		</div>
	)
}
