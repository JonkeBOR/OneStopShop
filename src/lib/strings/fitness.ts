export const fitnessStrings = {
  common: {
    cancel: 'Cancel',
    save: 'Save',
    add: 'Add',
    remove: 'Remove',
    rename: 'Rename',
    delete: 'Delete',
    optional: 'Optional',
    archived: 'Archived',
    noValue: '—',
    submit: 'Submit',
  },
  reorder: {
    handleFor: (name: string) => `Reorder ${name}`,
    roleDescription: 'reorderable item',
    instructions:
      'Press space or enter to pick up the item, the arrow keys to move it, space or enter to drop it, and escape to cancel. On a touch screen, press and hold the item, then drag it.',
    pickedUp: (name: string) => `Picked up ${name}.`,
    movedTo: (name: string, position: number, count: number) =>
      `${name} is at position ${position} of ${count}.`,
    droppedAt: (name: string, position: number, count: number) =>
      `${name} dropped at position ${position} of ${count}.`,
    cancelled: (name: string) => `Reordering cancelled. ${name} is back in its place.`,
  },
  tabBar: {
    label: 'Fitness tracker',
    home: 'Home',
    profile: 'Profile',
    workout: 'Workout',
  },
  navigation: {
    toHome: 'Fitness Tracker',
    toPrograms: 'Programs',
    toProgram: 'Program',
    toWorkout: 'Workout',
    toActiveProgram: 'Active program',
    toBlock: 'Current block',
    toExercises: 'Exercises',
    toSession: 'Workout session',
    toProfile: 'Profile',
  },
  notFound: {
    title: 'Not found',
    body: 'That page does not exist, or it is not yours.',
  },
  home: {
    title: 'Fitness Tracker',
    weighIn: 'Weigh in',
    weighInInputLabel: 'Bodyweight in kg',
    lastEntry: (kg: string) => `Last entry: ${kg} kg`,
    activeProgram: 'Active program',
    programBlock: (blockNumber: number, blockCount: number, label: string | null) =>
      label === null
        ? `Block ${blockNumber} of ${blockCount}`
        : `Block ${blockNumber} of ${blockCount} · ${label}`,
    programCardLabel: (programName: string, block: string) =>
      `Active program: ${programName}, ${block}`,
    blockProgress: 'Block progress',
    blockProgressValue: (finished: number, total: number) =>
      `${finished} of ${total} workouts finished`,
    noActiveProgram: 'No active program',
    chooseProgram: 'Choose a program to start training.',
  },
  profile: {
    title: 'Profile',
    programsLink: 'Programs',
    exercisesLink: 'Exercises',
  },
  progress: {
    heading: 'Progress',
    metricLabel: 'Measure',
    rangeLabel: 'Chart range',
    ranges: { '3m': '3 months', '1y': '1 year', all: 'All time' },
    variantLabel: 'Variant',
    legendLabel: 'Programs',
    deletedProgram: (name: string) => `${name} (deleted)`,
    retiredVariant: (name: string) => `${name} (deleted)`,
    tooltip: (date: string, kg: string) => `${date} · ${kg} kg`,
    bodyweight: {
      heading: 'Bodyweight',
      chartLabel: 'Bodyweight chart',
      empty: 'No weigh-ins in this range yet. Weigh in to start the chart.',
    },
    metrics: {
      heaviest: {
        option: 'Heaviest weight',
        chartLabel: 'Heaviest weight chart',
        empty: 'No weighted sets in this range yet. Log a workout to start the chart.',
      },
      '1rm': {
        option: 'Estimated 1RM',
        chartLabel: 'Estimated 1RM chart',
        note: 'Estimated from the best set of each session.',
        empty: 'No weighted sets of 1–12 reps in this range yet. Log a workout to start the chart.',
      },
    },
  },
  programs: {
    title: 'Programs',
    add: 'Add program',
    empty: 'No programs yet. Tap + to add one.',
    summary: (blocks: number, workouts: number) =>
      `${blocks} ${blocks === 1 ? 'block' : 'blocks'} · ${workouts} ${workouts === 1 ? 'workout' : 'workouts'}`,
  },
  programEdit: {
    nameLabel: 'Program name',
    newTitle: 'New program',
    nameFirst: 'Name the program, then set up its blocks and workouts.',
    blocksTitle: 'Training blocks',
    blockLabelLabel: (blockNumber: number) => `Label for block ${blockNumber}`,
    addBlock: 'Add block',
    workoutsTitle: 'Workouts',
    addWorkout: 'Add workout',
    noWorkouts: 'No workouts yet. Tap + to add one.',
    activate: 'Activate',
    activateConfirmLabel: 'Activate and pause the other',
    activateWillPause: (otherName: string) => `${otherName} will be paused and keep its place.`,
    active: 'Active',
    pause: 'Pause program',
    deleteProgram: 'Delete program',
    deleteConfirm:
      'Delete this program, its plan and its place in the program? Your logged sets are kept.',
    removeBlockFor: (blockNumber: number) => `Remove block ${blockNumber}`,
    removeBlockConfirmLabel: 'Remove block',
    removeBlockPlain: (blockNumber: number) => `Remove block ${blockNumber}?`,
    removeCurrentBlockMovesOn: (blockNumber: number, nextBlockNumber: number) =>
      `Block ${blockNumber} is the current block. Removing it moves you on to block ${nextBlockNumber}.`,
    removeCurrentBlockStartsAgain: (blockNumber: number) =>
      `Block ${blockNumber} is the current and last block. Removing it starts the program again at block 1.`,
    removeWorkoutFor: (name: string) => `Remove ${name}`,
    removeWorkoutConfirmLabel: 'Remove workout',
    removeWorkoutPlain: (name: string) => `Remove ${name}?`,
    removeWorkoutInProgress: 'Its open workout will be finished and its logged sets kept.',
    removeWorkoutMovesOn:
      'Removing it moves you on to the next unfinished workout, or the next block.',
  },
  workoutEdit: {
    nameLabel: 'Workout name',
    newTitle: 'New workout',
    nameFirst: 'Name the workout, then add its exercises.',
    slotsTitle: 'Exercises',
    noSlots: 'No exercises yet. Add the first one.',
    addExercise: 'Add exercise',
    choose: 'Choose an exercise…',
    exerciseLabel: 'Exercise',
    newExerciseOption: 'New exercise…',
    newExerciseNameLabel: 'New exercise name',
    setsLabel: 'Sets',
    repsLabel: 'Reps',
    periodizedLabel: 'Periodized',
    save: 'Save',
    removeSlotFor: (name: string) => `Remove ${name}`,
    removeSlotConfirmLabel: 'Remove exercise',
    removeSlotConfirm: (name: string) => `Remove ${name} from this workout?`,
    summary: (parts: string) => parts,
  },
  slotEdit: {
    exerciseTitle: 'Exercise',
    replace: 'Replace',
    replaceConfirmLabel: 'Replace exercise',
    replaceConfirm: 'Last weights for this exercise in this workout will be cleared.',
    replacementLabel: 'Replacement exercise',
    optionalToggle: 'Optional exercise',
    periodizedToggle: 'Periodized',
    periodizeConfirm:
      'Last weights for this exercise will be cleared, and each block gets its own sets and reps.',
    periodizeApply: 'Periodize',
    unperiodizeApply: 'Use for every block',
    everyBlockTitle: 'Every block',
    schemeSetsLabel: 'Number of sets',
    schemeRepsLabel: 'Reps per set',
    schemeSave: 'Save',
    blockTitle: (blockNumber: number, label: string | null) =>
      label === null ? `Block ${blockNumber}` : `Block ${blockNumber} · ${label}`,
    setNumber: (setNumber: number) => `Set ${setNumber}`,
    targetRepsLabel: (setNumber: number) => `Reps for set ${setNumber}`,
    lastWeight: (kg: string) => `Last weight: ${kg} kg`,
    addSet: 'Add set',
    removeLastSet: 'Remove last set',
    quickFill: 'Quick fill',
    quickFillSetsLabel: 'Sets',
    quickFillRepsLabel: 'Reps',
    quickFillApply: 'Fill',
    removeSetsConfirmLabel: 'Remove sets',
    removeSetsConfirm: 'This removes sets that have a last weight.',
    copyFromPrevious: 'Copy from previous block',
  },
  activeProgram: {
    open: 'Open',
    currentBlock: 'Current block',
    blocksTitle: 'Blocks',
    progress: (finished: number, total: number) => `${finished} / ${total} workouts`,
    status: {
      complete: 'Complete',
      current: 'Current',
      upcoming: 'Upcoming',
      skipped: 'Skipped',
    },
    editProgram: 'Edit program',
    skipToFor: (blockTitle: string) => `Skip to ${blockTitle}`,
    startAgainAtFor: (blockTitle: string) => `Start again at ${blockTitle}`,
    skipConfirmLabel: 'Skip',
    skipConfirmLater: (target: number, skippedFrom: number, skippedTo: number) =>
      skippedFrom === skippedTo
        ? `Skip to block ${target}? Block ${skippedFrom} will be marked as skipped. Your logged sets are kept.`
        : `Skip to block ${target}? Blocks ${skippedFrom}–${skippedTo} will be marked as skipped. Your logged sets are kept.`,
    skipConfirmStartAgain: 'Start the program again from block 1? Your logged sets are kept.',
    skipOpenWorkout: 'Your open workout will be finished.',
    pause: 'Pause program',
    pauseConfirmLabel: 'Pause',
    pauseConfirm: 'Pause this program? It keeps its place.',
  },
  block: {
    name: (blockNumber: number) => `Block ${blockNumber}`,
    title: (blockNumber: number, label: string | null) =>
      label === null ? `Block ${blockNumber}` : `Block ${blockNumber} · ${label}`,
    blockComplete: (blockNumber: number) => `Block ${blockNumber} complete`,
    programComplete: 'Program complete, starting again at block 1',
    suggested: 'Up next',
    finishedOn: (date: string) => `Finished ${date}`,
    inProgress: 'In progress',
    notStarted: 'Not started',
    noWorkouts: 'This program has no workouts.',
  },
  session: {
    heading: (workoutName: string, block: { number: number | null; label: string | null }) => {
      if (block.label !== null) {
        return `${workoutName} · ${block.label}`;
      }
      return block.number === null ? workoutName : `${workoutName} · Block ${block.number}`;
    },
    weightLabel: (setNumber: number, exerciseName?: string) =>
      exerciseName === undefined
        ? `Weight, set ${setNumber}`
        : `Weight, set ${setNumber}, ${exerciseName}`,
    repsLabel: (setNumber: number, exerciseName?: string) =>
      exerciseName === undefined
        ? `Reps, set ${setNumber}`
        : `Reps, set ${setNumber}, ${exerciseName}`,
    logLabel: (setNumber: number, exerciseName?: string) =>
      exerciseName === undefined
        ? `Log, set ${setNumber}`
        : `Log, set ${setNumber}, ${exerciseName}`,
    saveLabel: (setNumber: number, exerciseName?: string) =>
      exerciseName === undefined
        ? `Save, set ${setNumber}`
        : `Save, set ${setNumber}, ${exerciseName}`,
    loggedLabel: (setNumber: number) => `Set ${setNumber} logged`,
    repsOfTarget: (targetReps: number) => `/${targetReps}`,
    columns: { set: 'Set', weight: 'Weight (kg)', reps: 'Reps', log: 'Log' },
    finishWorkout: 'Finish workout',
    finishEmptyConfirmLabel: 'Finish',
    finishEmptyConfirm: 'Finish without logging any sets?',
    finishUnsavedConfirm: 'Finish without saving your corrections?',
    nothingToLog: 'There is nothing to log in this workout.',
    variantLabel: (exerciseName: string) => `Variant, ${exerciseName}`,
    slotOptionsLabel: (exerciseName: string) => `Options, ${exerciseName}`,
    variantLockedHint:
      'A set is already logged with this variant, so it cannot be changed in this workout.',
  },
  slotSectionEdit: {
    variantHeading: 'Exercise variant',
    descriptionHeading: 'Description',
    noDescription: 'No description yet. Add one on the exercise page.',
  },
  finished: {
    affirmations: [
      'Well done!',
      'Strong work!',
      'Every rep counts.',
      'Stronger than yesterday.',
      'Consistency wins.',
      'You showed up. That matters.',
      'Progress made!',
    ],
    summary: (workoutName: string) => `${workoutName} is finished.`,
    toBlock: (blockTitle: string) => `Go to ${blockTitle}`,
  },
  exercises: {
    title: 'Exercises',
    add: 'Add exercise',
    filterLabel: 'Filter exercises',
    showArchived: 'Show archived',
    empty: 'No exercises yet. Tap + to add one.',
    noMatches: 'No exercises match.',
  },
  exerciseEdit: {
    nameLabel: 'Exercise name',
    newTitle: 'New exercise',
    nameFirst: 'Name the exercise, then mark its muscles and add variants.',
    usedIn: 'Used in',
    notUsed: 'Not used in any workout yet.',
    usedItem: (programName: string, workoutName: string) => `${programName} · ${workoutName}`,
    archive: 'Archive',
    unarchive: 'Unarchive',
    delete: 'Delete exercise',
    deleteConfirmLabel: 'Delete',
    deleteConfirm: 'Delete this exercise?',
    musclesHeading: 'Muscles worked',
    variants: {
      heading: 'Variants',
      add: 'Add variant',
      edit: (name: string) => `Edit ${name}`,
      dialog: {
        createTitle: 'New variant',
        editTitle: 'Edit variant',
        nameLabel: 'Name',
        descriptionLabel: 'Description',
        create: 'Add',
        save: 'Save',
      },
      remove: (name: string) => `Remove ${name}`,
      removeConfirm: 'Last weights for this variant will be deleted.',
      removeConfirmLabel: 'Remove',
    },
  },
  anatomy: {
    chartLabel: 'Anatomy chart',
    summary: (names: readonly string[]) =>
      names.length === 0 ? 'No muscles marked' : `Muscles worked: ${names.join(', ')}`,
    roles: { primary: 'Primary', secondary: 'Secondary' },
  },
  programVolume: {
    heading: 'Weekly volume',
    blockLabel: 'Block',
    chartLabel: (blockTitle: string) => `Weekly volume, ${blockTitle}`,
    levels: { none: 'None', low: 'Low', target: 'On target', high: 'High' },
  },
} as const;

export const fitnessErrorStrings = {
  unauthorized: 'Your session has ended. Sign in again.',
  unexpected: 'Something went wrong. Try again.',
  'not-found': 'That could not be found.',
  'invalid-body': 'That request was not understood. Try again.',
  'name-required': 'Enter a name.',
  'name-too-long': 'That name is too long.',
  'name-taken': 'That name is already used.',
  'invalid-weight': 'Enter a weight in kg with at most two decimals.',
  'invalid-reps': 'Reps must be a whole number from 1 to 999.',
  'invalid-target': 'Reps must be a whole number from 1 to 999.',
  'invalid-block-count': 'Enter a whole number of blocks, at least 1.',
  'invalid-time-zone': 'Your time zone could not be read.',
  'invalid-position': 'That position does not exist.',
  'invalid-block': 'That block cannot be chosen.',
  'prescription-needs-a-set': 'Every exercise needs at least one set.',
  'slot-periodized': 'This exercise has its own scheme in each block.',
  'slot-not-periodized': 'This exercise uses one scheme for every block.',
  'already-weighed-in-today': "You've already weighed in today.",
  'exercise-in-use':
    'This exercise is used in a workout or has logged sets, so it cannot be deleted. Archive it instead.',
  'exercise-archived': 'That exercise is archived. Unarchive it first.',
  'exercise-already-in-workout': 'This workout already has that exercise.',
  'program-active': 'Pause the program before deleting it.',
  'program-needs-a-block': 'A program needs at least one block.',
  'program-incomplete':
    'Add at least one workout, and a set for every exercise, before activating.',
  'no-active-program': 'There is no active program.',
  'workout-not-in-active-program': 'That workout is not part of the active program.',
  'workout-already-finished': 'That workout is already finished in this block.',
  'session-not-in-progress': 'That workout is already finished. The page has been refreshed.',
  'planned-set-not-in-session': 'That set is not part of this workout.',
  'set-already-logged': 'That set is already logged. The page has been refreshed.',
  'variant-locked':
    'A set is already logged for this exercise, so its variant cannot be changed in this workout.',
  'variant-changed': 'This exercise was switched to another variant. The page has been refreshed.',
  'last-variant': 'An exercise needs at least one variant.',
  'description-too-long': 'That description is too long.',
} as const;
