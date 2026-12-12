'use client'

import type { SiteContent } from '../../stores/config-store'
import { Input } from '@/components/ui/input'

interface BeianFormProps {
	formData: SiteContent
	setFormData: React.Dispatch<React.SetStateAction<SiteContent>>
}

export function BeianForm({ formData, setFormData }: BeianFormProps) {
	return (
		<div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
				<div>
					<label className='text-secondary mb-1.5 block text-xs font-medium'>备案号</label>
					<Input
						type='text'
						value={formData.beian?.text || ''}
						onChange={e => setFormData({ ...formData, beian: { ...(formData.beian || { text: '', link: '' }), text: e.target.value } })}
						placeholder='例如：京ICP备12345678号'
					/>
				</div>
				<div>
					<label className='text-secondary mb-1.5 block text-xs font-medium'>备案链接（可选）</label>
					<Input
						type='url'
						value={formData.beian?.link || ''}
						onChange={e => setFormData({ ...formData, beian: { ...(formData.beian || { text: '', link: '' }), link: e.target.value } })}
						placeholder='https://beian.miit.gov.cn/'
					/>
				</div>
			</div>
	)
}
