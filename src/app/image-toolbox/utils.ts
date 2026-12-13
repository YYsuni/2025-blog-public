export type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png'

export const FORMATS: { value: OutputFormat; label: string; ext: string }[] = [
	{ value: 'image/webp', label: 'WEBP', ext: 'webp' },
	{ value: 'image/jpeg', label: 'JPG', ext: 'jpg' },
	{ value: 'image/png', label: 'PNG', ext: 'png' }
]

export type ConvertResult = {
	url: string
	size: number
	width: number
	height: number
	key: string
}

export type ImageItem = {
	id: string
	file: File
	preview: string
	width: number
	height: number
	result?: ConvertResult
	errorKey?: string
}

export function formatBytes(bytes: number) {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function baseName(name: string) {
	return name.replace(/\.[^.]+$/, '')
}

export async function convertImage(file: File, format: OutputFormat, quality: number, maxWidth: number | null) {
	const bitmap = await createImageBitmap(file)
	let { width, height } = bitmap
	if (maxWidth && width > maxWidth) {
		height = Math.round((height * maxWidth) / width)
		width = maxWidth
	}
	const canvas = document.createElement('canvas')
	canvas.width = width
	canvas.height = height
	const ctx = canvas.getContext('2d')
	if (!ctx) throw new Error('无法初始化画布')
	if (format === 'image/jpeg') {
		// JPG 不支持透明，铺白底
		ctx.fillStyle = '#fff'
		ctx.fillRect(0, 0, width, height)
	}
	ctx.drawImage(bitmap, 0, 0, width, height)
	bitmap.close()
	const blob = await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(b => (b ? resolve(b) : reject(new Error('导出失败'))), format, quality)
	})
	return { blob, width, height }
}

export function downloadUrl(url: string, filename: string) {
	const link = document.createElement('a')
	link.href = url
	link.download = filename
	document.body.appendChild(link)
	link.click()
	link.remove()
}
