'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'
import { useWriteStore } from './stores/write-store'
import { usePreviewStore } from './stores/preview-store'
import { WriteEditor } from './components/editor'
import { WriteSidebar } from './components/sidebar'
import { WriteActions } from './components/actions'
import { WritePreview } from './components/preview'

export default function WritePage() {
	const { form, cover, reset, restoreDraft, clearDraft } = useWriteStore()
	const { isPreview, closePreview } = usePreviewStore()

	useEffect(() => {
		reset()
		const restored = restoreDraft()
		if (restored) {
			toast.info('已自动恢复上次未发布的草稿', {
				action: {
					label: '清空草稿',
					onClick: () => {
						clearDraft()
						reset()
						toast.success('草稿已清空')
					}
				}
			})
		}
	}, [reset, restoreDraft, clearDraft])

	const coverPreviewUrl = cover ? (cover.type === 'url' ? cover.url : cover.previewUrl) : null

	return isPreview ? (
		<WritePreview form={form} coverPreviewUrl={coverPreviewUrl} onClose={closePreview} />
	) : (
		<>
			<div className='flex h-full justify-center gap-6 px-6 pt-24 pb-12'>
				<WriteEditor />
				<WriteSidebar />
			</div>

			<WriteActions />
		</>
	)
}
