'use client'

import { useState } from 'react'
import { ProjectCard, type Project } from './components/project-card'
import CreateDialog from './components/create-dialog'
import { pushProjects } from './services/push-projects'
import initialList from './list.json'
import type { ImageItem } from './components/image-upload-dialog'
import { useEditPage } from '@/hooks/use-edit-page'
import { EditToolbar, EditToolbarAddButton } from '@/components/edit-toolbar'
import { useLongPressDragSort } from '@/hooks/use-long-press-drag-sort'

export default function Page() {
	const [projects, setProjects] = useState<Project[]>(initialList as Project[])
	const [originalProjects, setOriginalProjects] = useState<Project[]>(initialList as Project[])
	const [editingProject, setEditingProject] = useState<Project | null>(null)
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [imageItems, setImageItems] = useState<Map<string, ImageItem>>(new Map())

	const { isEditMode, setIsEditMode, enterEditMode, isSaving, hideEditButton, keyInputRef, buttonText, handleSaveClick, handlePemChange } =
		useEditPage()

	const handleUpdate = (updatedProject: Project, oldProject: Project, imageItem?: ImageItem) => {
		setProjects(prev => prev.map(p => (p.url === oldProject.url ? updatedProject : p)))
		if (imageItem) {
			setImageItems(prev => {
				const newMap = new Map(prev)
				newMap.set(updatedProject.url, imageItem)
				return newMap
			})
		}
	}

	const handleAdd = () => {
		setEditingProject(null)
		setIsCreateDialogOpen(true)
	}

	const handleSaveProject = (updatedProject: Project) => {
		if (editingProject) {
			setProjects(projects.map(p => (p.url === editingProject.url ? updatedProject : p)))
		} else {
			setProjects([...projects, updatedProject])
		}
	}

	const handleDelete = (project: Project) => {
		if (confirm(`确定要删除 ${project.name} 吗？`)) {
			setProjects(projects.filter(p => p.url !== project.url))
		}
	}

	const persist = async () => {
		await pushProjects({ projects, imageItems })
		setOriginalProjects(projects)
		setImageItems(new Map())
	}

	const handleCancel = () => {
		setProjects(originalProjects)
		setImageItems(new Map())
		setIsEditMode(false)
	}

	const { drag, orderedVisibleItems: visibleProjects, draggedItem: draggedProject, containerProps, itemProps } = useLongPressDragSort({
		items: projects,
		visibleItems: projects,
		getId: project => project.url,
		enabled: isEditMode,
		onReorder: setProjects
	})

	return (
		<>
			<input ref={keyInputRef} type='file' accept='.pem' className='hidden' onChange={handlePemChange} />

			<div className='flex flex-col items-center justify-center px-6 pt-32 pb-12'>
				<div className='grid w-full max-w-[1200px] grid-cols-2 gap-6 max-md:grid-cols-1' {...containerProps}>
					{visibleProjects.map(project => (
						<div key={project.url} {...itemProps(project)}>
							<ProjectCard project={project} isEditMode={isEditMode} onUpdate={handleUpdate} onDelete={() => handleDelete(project)} />
						</div>
					))}
				</div>

				{drag && draggedProject && (
					<div className='pointer-events-none fixed z-50 rotate-1 shadow-2xl' style={{ left: drag.x, top: drag.y, width: drag.width, height: drag.height }}>
						<ProjectCard project={draggedProject} isEditMode={isEditMode} />
					</div>
				)}
			</div>

			<EditToolbar
				isEditMode={isEditMode}
				isSaving={isSaving}
				hideEditButton={hideEditButton}
				buttonText={buttonText}
				onEdit={enterEditMode}
				onCancel={handleCancel}
				onSave={() => handleSaveClick(persist)}
				extraEditActions={<EditToolbarAddButton onClick={handleAdd} />}
			/>

			{isCreateDialogOpen && <CreateDialog project={editingProject} onClose={() => setIsCreateDialogOpen(false)} onSave={handleSaveProject} />}
		</>
	)
}
