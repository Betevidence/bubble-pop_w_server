const BALL_WIDTH = 50;
const BALL_HEIGHT = 50;
const BALL_SPRITE_WIDTH = 16;
const BALL_SPRITE_HEIGHT = 16;
const DEBUG_SHOW_BALL_DATA = false
const DEBUG_SHOW_CENTERS = false
const DEBUG_SHOW_CENTERS_TIMEOUT = 2000
const DEBUG_USE_HARDCODE_STOCK = false;
const DEBUG_NO_RESTORE = true;

const ANIMATIONS_COUNT = 5
const ANIMATIONS_FRAMES = 20
const ANIMATION_DURATION = 50
/**
 * Used to restrain the animation to 60Hz. 60Hz -> 16.67s per frame.
 */
const ANIMATION_FRAME_TIMING = 16.67
const DEATH_ANIMATION_WIDTH = 91
const DEATH_ANIMATION_HEIGHT = 190
const DEATH_ANIMATION_SCALE = 2.5;

const CREATION_X = 500; // Upper corner of ball spawnzone
const CREATION_Y = 0; // Upper corner of ball spawnzone
const CREATION_COUNT = 7; // Number of balls per row

const CANNONBALL_VELOCITY = 10
const GHOST_VELOCITY = 20

const CANNON_WIDTH = 150;
const CANNON_HEIGHT = 150;
const CANNON_X = 625;
const CANNON_Y = 500;

const IS_CANNON_BALL = 1;
const IS_CANNON_BALL_GHOST = 2;

const WALL_WIDTH = 15
const WALL_HEIGHT = 600
const WALL_Y = 100
const WALL_LEFT_X = 400
const WALL_RIGHT_OFFSET_X = 500;

const DETECTION_FREQUENCY = 50
const DETECTION_FREQUENCY_GHOST = 3

const COLOR_GROUP_BASE = -0.15
const COLOR_GROUP_OFFSET = 0.05

const MOVE_PIXELS = 3;
const MOVE_LENGTH = 45;
const MOVE_INTERVAL = 25;

const MODE_LANDSCAPE = 0;
const MODE_PORTRAIT = 1;
