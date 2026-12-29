'use client'

import { useEffect, useRef, useState } from 'react'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react'
import { common, createLowlight } from 'lowlight'
import { CODE_LANGUAGES, filterCodeLanguages, normalizeCodeLanguage, type CodeLanguage } from '../lib/code-languages'
import { LanguageSuggestionList, POPULAR_CODE_LANGUAGES } from '../components/language-suggestions'

// Editor highlighting uses lowlight's common set (~37 grammars). The full
// highlight.js set is ~1.55 MB of grammar source vs ~310 KB for common, too
// much for the /write page; languages outside common (pascal, pegjs, …)
// render as plain text here and get Shiki highlighting in preview/article.
const lowlight = createLowlight(common)

// Shiki calls it objective-c, highlight.js objectivec
lowlight.register('objective-c', common.objectivec)

// Register every suggestion name/alias lowlight lacks as plaintext, so the
// plugin highlights them as plain text instead of auto-guessing a language
for (const entry of CODE_LANGUAGES) {
	for (const name of [entry.name, ...(entry.aliases ?? [])]) {
		if (!lowlight.registered(name)) lowlight.register(name, common.plaintext)
	}
}

// No language (or an unknown custom one) must stay plain, not highlightAuto
const plainLowlight = {
	highlight: lowlight.highlight,
	listLanguages: lowlight.listLanguages,
	registered: lowlight.registered,
	highlightAuto: (value: string) => ({ type: 'root', children: [{ type: 'text', value }] })
}

// NodeViewContent's generic does not infer from the `as` prop in JSX
const CodeContent = NodeViewContent as React.FC<{ as: string }>

function CodeBlockView({ node, updateAttributes }: NodeViewProps) {
	const language = (node.attrs.language as string | null) || ''
	const [value, setValue] = useState(language)
	const [open, setOpen] = useState(false)
	const [activeIndex, setActiveIndex] = useState(0)
	const focusedRef = useRef(false)
	const skipBlurCommitRef = useRef(false)
	const inputRef = useRef<HTMLInputElement>(null)

	// Follow external changes (undo, source-mode edits) while not typing here
	useEffect(() => {
		if (!focusedRef.current) setValue(language)
	}, [language])

	const items: CodeLanguage[] = value.trim()
		? filterCodeLanguages(value)
		: POPULAR_CODE_LANGUAGES.map(name => CODE_LANGUAGES.find(entry => entry.name === name) ?? { name })

	const commit = (raw: string) => {
		const normalized = normalizeCodeLanguage(raw)
		// Invalid characters: revert instead of writing a broken fence label
		if (raw.trim() && !normalized) {
			setValue(language)
			return
		}
		setValue(normalized ?? '')
		if ((normalized ?? '') !== language) updateAttributes({ language: normalized })
	}

	const pick = (entry: CodeLanguage) => {
		setValue(entry.name)
		setOpen(false)
		if (entry.name !== language) updateAttributes({ language: entry.name })
		inputRef.current?.focus()
	}

	return (
		<NodeViewWrapper className='code-block-node'>
			<pre>
				<CodeContent as='code' />
			</pre>
			{/* Typora-style language box at the block's bottom-right, always
			    visible (low-key) so it is discoverable and tappable on iPad */}
			<div contentEditable={false} className='code-block-language' onMouseDown={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
				<input
					ref={inputRef}
					value={value}
					placeholder='添加语言'
					aria-label='代码块语言'
					autoCapitalize='off'
					autoCorrect='off'
					spellCheck={false}
					onFocus={() => {
						focusedRef.current = true
						setActiveIndex(0)
						setOpen(true)
					}}
					onBlur={() => {
						focusedRef.current = false
						setOpen(false)
						if (skipBlurCommitRef.current) skipBlurCommitRef.current = false
						else commit(value)
					}}
					onChange={event => {
						setValue(event.target.value)
						setActiveIndex(0)
						setOpen(true)
					}}
					onKeyDown={event => {
						if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
							event.preventDefault()
							if (!open) setOpen(true)
							else if (items.length) setActiveIndex(index => (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length)
						} else if (event.key === 'Enter') {
							event.preventDefault()
							if (open && items[activeIndex]) pick(items[activeIndex])
							else inputRef.current?.blur()
						} else if (event.key === 'Escape') {
							event.preventDefault()
							skipBlurCommitRef.current = true
							setValue(language)
							setOpen(false)
							inputRef.current?.blur()
						}
					}}
					className='h-7 w-32 rounded-lg px-2.5 text-right font-mono text-xs opacity-70 transition-opacity outline-none placeholder:font-sans hover:opacity-100 focus:opacity-100'
					style={{
						background: 'var(--color-article)',
						color: 'var(--color-primary)',
						border: '1px solid color-mix(in srgb, var(--color-primary) 18%, transparent)'
					}}
				/>
				{open && (
					<LanguageSuggestionList
						items={items}
						activeIndex={activeIndex}
						onPick={pick}
						onHover={setActiveIndex}
						className='absolute top-full right-0 z-30 mt-1'
					/>
				)}
			</div>
		</NodeViewWrapper>
	)
}

export const EditorCodeBlock = CodeBlockLowlight.extend({
	addNodeView() {
		return ReactNodeViewRenderer(CodeBlockView, {
			// Keystrokes/clicks in the language box must not reach ProseMirror
			// (Backspace there would otherwise delete the selected code block)
			stopEvent: ({ event }) => event.target instanceof Element && !!event.target.closest('.code-block-language')
		})
	}
}).configure({
	lowlight: plainLowlight
})
