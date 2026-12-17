import siteContent from '@/config/site-content.json'

export default function Head() {
	const faviconVersion = (siteContent as { faviconVersion?: number }).faviconVersion
	const faviconHref = faviconVersion ? `/favicon.png?v=${faviconVersion}` : '/favicon.png'

	return (
		<head>
			<meta name='viewport' content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no' />
			<link rel='manifest' href='/manifest.json' />

			<link rel='icon' href={faviconHref} />

			<link rel='preconnect' href='https://fonts.googleapis.cn' />
			<link rel='preconnect' href='https://fonts.gstatic.cn' crossOrigin='anonymous' />

			<link href='https://fonts.googleapis.cn/css2?family=Averia+Gruesa+Libre&display=swap' rel='stylesheet' />

		</head>
	)
}
