import {
	Button,
	Container,
	Text,
	Title,
	Modal,
	TextInput,
	Group,
	Card,
	ActionIcon,
	Badge,
	Divider,
	Progress,
	Checkbox,
	SegmentedControl,
} from '@mantine/core';
import { useState, useRef, useEffect, useMemo } from 'react';
import { MoonStars, Sun, Trash, Edit, Plus } from 'tabler-icons-react';
import {
	MantineProvider,
	ColorSchemeProvider,
} from '@mantine/core';
import { useColorScheme } from '@mantine/hooks';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
	const [tasks, setTasks] = useState([]);
	const [opened, setOpened] = useState(false);
	const [editMode, setEditMode] = useState(false);
	const [editIndex, setEditIndex] = useState(null);
	const [filter, setFilter] = useState('all');

	const preferredColorScheme = useColorScheme();
	const [colorScheme, setColorScheme] = useLocalStorage({
		key: 'mantine-color-scheme',
		defaultValue: preferredColorScheme,
		getInitialValueInEffect: true,
	});
	const toggleColorScheme = value =>
		setColorScheme(value || (colorScheme === 'dark' ? 'light' : 'dark'));

	useHotkeys([['mod+J', () => toggleColorScheme()]]);

	const taskTitle = useRef('');
	const taskSummary = useRef('');

	// ---- CRUD Operations ----
	function createTask() {
		const newTasks = [
			...tasks,
			{
				title: taskTitle.current.value,
				summary: taskSummary.current.value,
				date: new Date().toLocaleString(),
				completed: false,
			},
		];
		setTasks(newTasks);
		saveTasks(newTasks);
	}

	function deleteTask(index) {
		const updated = [...tasks];
		updated.splice(index, 1);
		setTasks(updated);
		saveTasks(updated);
	}

	function editTask(index) {
		setEditMode(true);
		setEditIndex(index);
		setOpened(true);
		setTimeout(() => {
			taskTitle.current.value = tasks[index].title;
			taskSummary.current.value = tasks[index].summary;
		}, 100);
	}

	function updateTask() {
		const updated = [...tasks];
		updated[editIndex] = {
			...updated[editIndex],
			title: taskTitle.current.value,
			summary: taskSummary.current.value,
		};
		setTasks(updated);
		saveTasks(updated);
		setEditMode(false);
		setEditIndex(null);
	}

	function toggleTaskCompletion(index) {
		const updated = [...tasks];
		updated[index].completed = !updated[index].completed;
		setTasks(updated);
		saveTasks(updated);
	}

	function loadTasks() {
		const loaded = localStorage.getItem('tasks');
		const parsed = JSON.parse(loaded);
		if (parsed) setTasks(parsed);
	}

	function saveTasks(tasks) {
		localStorage.setItem('tasks', JSON.stringify(tasks));
	}

	useEffect(() => {
		loadTasks();
	}, []);

	// ---- Derived Data ----
	const filteredTasks = useMemo(() => {
		if (filter === 'completed') return tasks.filter(t => t.completed);
		if (filter === 'pending') return tasks.filter(t => !t.completed);
		return tasks;
	}, [filter, tasks]);

	const completedCount = tasks.filter(t => t.completed).length;
	const completionPercent =
		tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

	// ---- UI ----
	return (
		<ColorSchemeProvider
			colorScheme={colorScheme}
			toggleColorScheme={toggleColorScheme}>
			<MantineProvider
				theme={{
					colorScheme,
					fontFamily: 'Inter, sans-serif',
					defaultRadius: 'lg',
				}}
				withGlobalStyles
				withNormalizeCSS>
				<div
					style={{
						minHeight: '100vh',
						background:
							colorScheme === 'dark'
								? 'linear-gradient(135deg, #1a1b1e, #2c2e33)'
								: 'linear-gradient(135deg, #e0f7fa, #ffffff)',
						transition: 'background 0.3s ease-in-out',
					}}>
					{/* Task Modal */}
					<Modal
						opened={opened}
						size={'md'}
						title={editMode ? 'Edit Task ✏️' : 'New Task 📝'}
						withCloseButton={false}
						onClose={() => {
							setOpened(false);
							setEditMode(false);
						}}
						centered
						transitionProps={{ transition: 'fade', duration: 200 }}>
						<TextInput
							mt={'md'}
							ref={taskTitle}
							placeholder={'Task Title'}
							required
							label={'Title'}
							radius='md'
						/>
						<TextInput
							ref={taskSummary}
							mt={'md'}
							placeholder={'Task Summary'}
							label={'Summary'}
							radius='md'
						/>
						<Group mt={'md'} position={'apart'}>
							<Button
								onClick={() => {
									setOpened(false);
									setEditMode(false);
								}}
								variant='default'>
								Cancel
							</Button>
							<Button
								onClick={() => {
									if (editMode) updateTask();
									else createTask();
									setOpened(false);
								}}
								variant='gradient'
								gradient={{ from: 'indigo', to: 'cyan' }}>
								{editMode ? 'Update Task' : 'Create Task'}
							</Button>
						</Group>
					</Modal>

					{/* Main Container */}
					<Container size={600} py={60}>
						<Group position='apart' mb={30}>
							<Title
								order={2}
								style={{
									fontWeight: 900,
									background:
										'linear-gradient(90deg, #0077ff, #00c6ff)',
									WebkitBackgroundClip: 'text',
									WebkitTextFillColor: 'transparent',
								}}>
								Task Manager Pro
							</Title>
							<ActionIcon
								color='blue'
								onClick={() => toggleColorScheme()}
								size='lg'
								variant='filled'>
								{colorScheme === 'dark' ? (
									<Sun size={18} />
								) : (
									<MoonStars size={18} />
								)}
							</ActionIcon>
						</Group>

						{/* Filter + Progress Bar */}
						<Group position='apart' mb='md'>
							<SegmentedControl
								value={filter}
								onChange={setFilter}
								data={[
									{ label: 'All', value: 'all' },
									{ label: 'Completed', value: 'completed' },
									{ label: 'Pending', value: 'pending' },
								]}
								fullWidth
							/>
						</Group>

						<Text size='sm' mt='sm' mb={5} color='dimmed'>
							Task Completion Progress
						</Text>
						<Progress
							value={completionPercent}
							animate
							color='teal'
							size='lg'
							radius='xl'
							style={{
								boxShadow:
									'0 2px 10px rgba(0, 200, 255, 0.2)',
							}}
						/>
						<Text size='sm' mt={6} align='right' color='dimmed'>
							{Math.round(completionPercent)}% done
						</Text>

						{/* Task List */}
						<AnimatePresence>
							{filteredTasks.length > 0 ? (
								filteredTasks.map((task, index) => (
									<motion.div
										key={index}
										initial={{ opacity: 0, y: 10 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -10 }}
										transition={{ duration: 0.3 }}>
										<Card
											withBorder
											shadow='md'
											p='lg'
											mt='sm'
											style={{
												background:
													colorScheme === 'dark'
														? '#2C2E33'
														: '#f9fbfc',
												borderLeft: task.completed
													? '5px solid #00b894'
													: '5px solid transparent',
												transition: 'all 0.3s ease',
											}}>
											<Group position='apart' mb='sm'>
												<Checkbox
													checked={task.completed}
													onChange={() =>
														toggleTaskCompletion(index)
													}
													label={
														<Text
															style={{
																textDecoration: task.completed
																	? 'line-through'
																	: 'none',
															}}>
															{task.title}
														</Text>
													}
												/>
												<Group spacing='xs'>
													<ActionIcon
														onClick={() =>
															editTask(index)
														}
														color='yellow'
														variant='light'>
														<Edit size={16} />
													</ActionIcon>
													<ActionIcon
														onClick={() =>
															deleteTask(index)
														}
														color='red'
														variant='light'>
														<Trash size={16} />
													</ActionIcon>
												</Group>
											</Group>
											<Text
												color='dimmed'
												size='sm'
												mb='xs'>
												{task.summary ||
													'No summary provided'}
											</Text>
											<Divider my='sm' />
											<Badge
												color={
													task.completed
														? 'teal'
														: 'gray'
												}
												variant='light'
												size='sm'>
												{task.completed
													? 'Completed'
													: 'Pending'}{' '}
												• {task.date}
											</Badge>
										</Card>
									</motion.div>
								))
							) : (
								<motion.div
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.3 }}>
									<Text
										align='center'
										mt='lg'
										color='dimmed'
										style={{ fontSize: '1.1rem' }}>
										No tasks in this view 👀
									</Text>
								</motion.div>
							)}
						</AnimatePresence>

						{/* Add Task Button */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.3 }}>
							<Button
								onClick={() => {
									setOpened(true);
									setEditMode(false);
									taskTitle.current.value = '';
									taskSummary.current.value = '';
								}}
								fullWidth
								mt={'lg'}
								size='md'
								leftIcon={<Plus size={18} />}
								variant='gradient'
								gradient={{ from: 'teal', to: 'lime' }}
								radius='xl'
								style={{
									boxShadow:
										'0 4px 14px rgba(0, 128, 255, 0.2)',
								}}>
								New Task
							</Button>
						</motion.div>
					</Container>
				</div>
			</MantineProvider>
		</ColorSchemeProvider>
	);
}
