'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Search, SkipBack, SkipForward, ListMusic, Loader2 } from 'lucide-react'
import clsx from 'clsx'

const API = 'https://music.kobari.de5.net/api'
const PLAYLIST_ID = '3197517896'

type Song = { title: string; author: string; pic: string; url: string; lrc: string }
type LyricLine = { time: number; text: string }

function parseLrc(raw: string): LyricLine[] {
	const lines: LyricLine[] = []
	for (const line of raw.split('\n')) {
		const m = line.match(/\[(\d+):(\d+(?:\.\d+)?)\](.*)/)
		if (m) lines.push({ time: Number(m[1]) * 60 + Number(m[2]), text: m[3].trim() })
	}
	return lines.filter(l => l.text).sort((a, b) => a.time - b.time)
}

export default function MusicPage() {
	const [songs, setSongs] = useState<Song[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [query, setQuery] = useState('')
	const [mode, setMode] = useState<'playlist' | 'search'>('playlist')
	const [current, setCurrent] = useState(-1)
	const [playing, setPlaying] = useState(false)
	const [progress, setProgress] = useState(0)
	const [duration, setDuration] = useState(0)
	const [lyrics, setLyrics] = useState<LyricLine[]>([])
	const audioRef = useRef<HTMLAudioElement | null>(null)
	const lyricBoxRef = useRef<HTMLDivElement | null>(null)

	const load = useCallback(async (type: string, id: string) => {
		setLoading(true)
		setError('')
		try {
			const res = await fetch(`${API}?server=netease&type=${type}&id=${encodeURIComponent(id)}`)
			if (!res.ok) throw new Error(String(res.status))
			const data = (await res.json()) as Song[]
			setSongs(Array.isArray(data) ? data : [])
		} catch {
			setError('加载失败，音乐 API 暂时不可用')
			setSongs([])
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		load('playlist', PLAYLIST_ID)
	}, [load])

	const play = useCallback(
		async (index: number, list: Song[] = songs) => {
			const song = list[index]
			if (!song) return
			setCurrent(index)
			const audio = audioRef.current
			if (audio) {
				audio.src = song.url
				audio.play().catch(() => {})
			}
			setLyrics([])
			try {
				const res = await fetch(song.lrc)
				if (res.ok) setLyrics(parseLrc(await res.text()))
			} catch {}
		},
		[songs]
	)

	const activeLyric = useMemo(() => {
		let idx = -1
		for (let i = 0; i < lyrics.length; i++) if (lyrics[i].time <= progress) idx = i
		return idx
	}, [lyrics, progress])

	useEffect(() => {
		const box = lyricBoxRef.current
		const el = box?.children[activeLyric] as HTMLElement | undefined
		if (box && el) box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + 20, behavior: 'smooth' })
	}, [activeLyric])

	const onSearch = () => {
		const q = query.trim()
		if (!q) return
		setMode('search')
		setCurrent(-1)
		load('search', q)
	}

	const backToPlaylist = () => {
		setMode('playlist')
		setQuery('')
		setCurrent(-1)
		load('playlist', PLAYLIST_ID)
	}

	const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
	const now = current >= 0 ? songs[current] : null

	return (
		<div className='mx-auto w-full max-w-5xl px-4 pt-24 pb-40 sm:px-6'>
			<div className='rounded-[2rem] bg-white/70 p-6 shadow-xl shadow-sky-200/40 backdrop-blur-xl sm:p-8'>
				<h1 className='flex items-center gap-3 text-3xl font-bold text-slate-800'>
					<ListMusic className='h-8 w-8 text-sky-500' /> 音乐
				</h1>
				<p className='mt-2 text-sm text-slate-500'>我的网易云歌单 · 也可以搜索任意歌曲</p>

				<div className='mt-6 flex flex-wrap gap-3'>
					<div className='relative min-w-56 flex-1'>
						<Search className='absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400' />
						<input
							value={query}
							onChange={e => setQuery(e.target.value)}
							onKeyDown={e => e.key === 'Enter' && onSearch()}
							placeholder='搜索歌曲 / 歌手'
							className='w-full rounded-full border border-sky-100 bg-white py-3 pr-4 pl-11 text-sm outline-none focus:border-sky-300'
						/>
					</div>
					<button onClick={onSearch} className='rounded-full bg-sky-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-sky-600 active:scale-95'>
						搜索
					</button>
					{mode === 'search' && (
						<button onClick={backToPlaylist} className='rounded-full border border-sky-200 bg-white px-6 py-3 text-sm text-sky-600 transition active:scale-95'>
							回到歌单
						</button>
					)}
				</div>

				<div className='mt-4 text-sm text-slate-500'>
					{loading ? (
						<span className='flex items-center gap-2'>
							<Loader2 className='h-4 w-4 animate-spin' /> 加载中…
						</span>
					) : error ? (
						<span className='text-red-500'>{error}</span>
					) : (
						`${mode === 'playlist' ? '歌单' : '搜索结果'} · 共 ${songs.length} 首`
					)}
				</div>

				<div className='mt-4 grid gap-6 lg:grid-cols-[1fr_320px]'>
					<div className='max-h-[560px] overflow-y-auto pr-1'>
						{songs.map((song, i) => (
							<button
								key={i}
								onClick={() => play(i)}
								className={clsx(
									'flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition hover:bg-sky-50',
									i === current && 'bg-sky-100/80'
								)}>
								<span className='w-8 shrink-0 text-right text-xs text-slate-400'>{i + 1}</span>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img src={song.pic} alt='' className='h-11 w-11 shrink-0 rounded-xl bg-sky-100 object-cover' loading='lazy' />
								<span className='min-w-0'>
									<span className={clsx('block truncate text-sm font-medium', i === current ? 'text-sky-600' : 'text-slate-800')}>{song.title}</span>
									<span className='block truncate text-xs text-slate-500'>{song.author}</span>
								</span>
								{i === current && playing && <span className='ml-auto text-sky-500'>♪</span>}
							</button>
						))}
					</div>

					<div className='rounded-3xl bg-sky-50/70 p-5'>
						<div className='text-sm font-medium text-slate-700'>歌词</div>
						<div ref={lyricBoxRef} className='relative mt-3 h-[480px] overflow-y-auto pr-1 text-sm leading-8 text-slate-500'>
							{lyrics.length === 0 ? (
								<p className='text-slate-400'>{now ? '暂无歌词' : '选一首歌开始播放'}</p>
							) : (
								lyrics.map((line, i) => (
									<p key={i} className={clsx('transition', i === activeLyric && 'font-semibold text-sky-600')}>
										{line.text}
									</p>
								))
							)}
						</div>
					</div>
				</div>
			</div>

			<div className='fixed bottom-4 left-1/2 z-40 w-[min(64rem,calc(100%-2rem))] -translate-x-1/2 rounded-[1.75rem] bg-white/85 px-5 py-4 shadow-2xl shadow-sky-300/30 backdrop-blur-xl'>
				<div className='flex items-center gap-4'>
					{now?.pic && (
						// eslint-disable-next-line @next/next/no-img-element
						<img src={now.pic} alt='' className={clsx('h-12 w-12 rounded-full object-cover', playing && 'animate-[spin_8s_linear_infinite]')} />
					)}
					<div className='min-w-0 flex-1'>
						<div className='truncate text-sm font-semibold text-slate-800'>{now ? `${now.title} — ${now.author}` : '未播放'}</div>
						<div className='mt-1.5 flex items-center gap-2 text-xs text-slate-400'>
							<span>{fmt(progress)}</span>
							<input
								type='range'
								min={0}
								max={duration || 0}
								value={progress}
								onChange={e => {
									if (audioRef.current) audioRef.current.currentTime = Number(e.target.value)
								}}
								className='h-1 flex-1 accent-sky-500'
							/>
							<span>{fmt(duration)}</span>
						</div>
					</div>
					<div className='flex items-center gap-2'>
						<button
							onClick={() => current > 0 && play(current - 1)}
							className='rounded-full p-2 text-slate-600 transition hover:bg-sky-50 active:scale-95'
							aria-label='上一首'>
							<SkipBack className='h-5 w-5' />
						</button>
						<button
							onClick={() => {
								const audio = audioRef.current
								if (!audio) return
								if (!now && songs.length) play(0)
								else if (playing) audio.pause()
								else audio.play().catch(() => {})
							}}
							className='rounded-full bg-sky-500 p-3 text-white shadow-lg shadow-sky-300/50 transition hover:bg-sky-600 active:scale-95'
							aria-label='播放/暂停'>
							{playing ? <Pause className='h-5 w-5' /> : <Play className='h-5 w-5' />}
						</button>
						<button
							onClick={() => current + 1 < songs.length && play(current + 1)}
							className='rounded-full p-2 text-slate-600 transition hover:bg-sky-50 active:scale-95'
							aria-label='下一首'>
							<SkipForward className='h-5 w-5' />
						</button>
					</div>
				</div>
			</div>

			<audio
				ref={audioRef}
				onPlay={() => setPlaying(true)}
				onPause={() => setPlaying(false)}
				onTimeUpdate={e => setProgress(e.currentTarget.currentTime)}
				onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)}
				onEnded={() => current + 1 < songs.length && play(current + 1)}
			/>
		</div>
	)
}
