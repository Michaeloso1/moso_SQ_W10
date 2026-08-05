// Side Quest 8: Self-Testing and Iteration — polish of Side Quest 2
// (Celeste platformer). Three revisions made after structured
// self-testing; see README's Self-Testing and Iteration section
// for the full writeup of each problem, test, change, and result.

let bgImg;
let playerImg;

let player;
let gravity = 0.6;
let jumpForce = -12;
let moveSpeed = 4;

let platforms = [];
let bouncePlatform;
let bounceForce = -20;
let bounceFlashTimer = 0;

// ------------------------------------------------------------
// REVISION 1 (functionality/interaction): jump now requires a
// fresh key press instead of firing repeatedly while UP_ARROW
// is held down. See keyPressed() and the jump check in draw().
// ------------------------------------------------------------
let jumpRequested = false;

// ------------------------------------------------------------
// REVISION 3 (feedback): tracks a short "you fell" flash/message
// so falling off the bottom is clearly communicated instead of
// silently teleporting the player back to the start.
// ------------------------------------------------------------
let fellFlashTimer = 0;

function preload() {
  bgImg = loadImage('assets/images/mountain.jpg');
  playerImg = loadImage('assets/images/stitch.jpg');
}

function setup() {
  createCanvas(800, 500);

  player = {
    x: 60,
    y: 400,
    w: 40,
    h: 40,
    vx: 0,
    vy: 0,
    onGround: false
  };

  platforms = [
    { x: 0, y: 460, w: 700, h: 40 }, // ground now stops short of the
                                     // right edge, leaving an intentional
                                     // pit from x=700-800 so falling is
                                     // an actual reachable outcome
    { x: 120, y: 380, w: 120, h: 20 },
    { x: 320, y: 320, w: 100, h: 20 },
    { x: 480, y: 250, w: 120, h: 20 },
    { x: 260, y: 180, w: 100, h: 20 },
    { x: 600, y: 120, w: 140, h: 20 }
  ];

  bouncePlatform = { x: 40, y: 250, w: 90, h: 20 };
}

// ------------------------------------------------------------
// REVISION 1: keyPressed() registers a fresh jump request only
// on the discrete moment the key goes down, not while held.
// ------------------------------------------------------------
function keyPressed() {
  if (keyCode === UP_ARROW) {
    jumpRequested = true;
  }
}

function draw() {
  image(bgImg, 0, 0, width, height);

  noStroke();
  fill(90, 70, 60, 220);
  for (let p of platforms) {
    rect(p.x, p.y, p.w, p.h, 4);
  }

  if (bounceFlashTimer > 0) {
    fill(120, 255, 255);
    bounceFlashTimer--;
  } else {
    fill(0, 220, 220);
  }
  rect(bouncePlatform.x, bouncePlatform.y, bouncePlatform.w, bouncePlatform.h, 4);

  player.vy += gravity;
  player.x += player.vx;
  player.y += player.vy;
  player.onGround = false;

  player.vx = 0;
  if (keyIsDown(LEFT_ARROW)) player.vx = -moveSpeed;
  if (keyIsDown(RIGHT_ARROW)) player.vx = moveSpeed;

  for (let p of platforms) {
    if (
      player.x < p.x + p.w &&
      player.x + player.w > p.x &&
      player.y + player.h > p.y &&
      player.y + player.h < p.y + p.h + player.vy + 1 &&
      player.vy >= 0
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (
    player.x < bouncePlatform.x + bouncePlatform.w &&
    player.x + player.w > bouncePlatform.x &&
    player.y + player.h > bouncePlatform.y &&
    player.y + player.h < bouncePlatform.y + bouncePlatform.h + player.vy + 1 &&
    player.vy >= 0
  ) {
    player.y = bouncePlatform.y - player.h;
    player.vy = bounceForce;
    player.onGround = false;
    bounceFlashTimer = 15;
  }

  player.x = constrain(player.x, 0, width - player.w);

  if (player.y > height) {
    // REVISION 3: trigger the fall-feedback flash/message
    // instead of silently resetting the player's position.
    player.x = 60;
    player.y = 400;
    player.vy = 0;
    fellFlashTimer = 30;
  }

  // REVISION 1: jump only fires on a genuinely fresh press,
  // and jumpRequested is cleared every frame regardless of
  // whether it resulted in a jump, so holding the key cannot
  // queue up repeated jumps.
  if (jumpRequested && player.onGround) {
    player.vy = jumpForce;
    player.onGround = false;
  }
  jumpRequested = false;

  image(playerImg, player.x, player.y, player.w, player.h);

  // REVISION 2: HUD text now sits on a semi-transparent dark
  // background box with a subtle stroke, instead of plain white
  // text directly over the bright background image.
  let hudText = 'Arrow keys to move, UP to jump. Cyan platform = super bounce.';
  textSize(14);
  let hudW = textWidth(hudText) + 16;

  noStroke();
  fill(20, 20, 20, 160);
  rect(4, 4, hudW, 24, 4);

  fill(255);
  textAlign(LEFT, TOP);
  text(hudText, 12, 10);

  // REVISION 3: brief red flash + message after falling, so the
  // reset reads as intentional feedback rather than a glitch.
  if (fellFlashTimer > 0) {
    let alpha = map(fellFlashTimer, 30, 0, 120, 0);
    noStroke();
    fill(200, 30, 30, alpha);
    rect(0, 0, width, height);

    fill(255, 255, 255, map(fellFlashTimer, 30, 0, 255, 0));
    textAlign(CENTER, CENTER);
    textSize(28);
    text('You fell — try again!', width / 2, height / 2);

    fellFlashTimer--;
  }
}