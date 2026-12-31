import { BeeEntity } from '../src/core/BeeEntity.js';
import { BeePlayer } from '../src/gameplay/BeePlayer.js';
import { BeePlatform } from '../src/gameplay/BeePlatform.js';
import { BeeCollisionSystem } from '../src/physics/BeeCollisionSystem.js';

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function solidWorld(mover, platforms) {
    const system = new BeeCollisionSystem(null);
    system.setGroup('movers', [mover]);
    system.setGroup('solids', platforms);
    system.solid('movers', 'solids');
    return system;
}

// #10: resting flush counts as grounded
{
    const ground = new BeePlatform(0, 128, 200, 20);
    const mover = new BeeEntity(40, 104, 24, 24);
    assert(mover.resolvePlatformCollision(ground) === true, '#10 flush contact is a landing');
    assert(mover.isGrounded === true && mover.worldY === 104, '#10 grounded without moving');
}

// #10: stays grounded on every frame, with no jitter (platform on a hash cell boundary)
{
    const ground = new BeePlatform(0, 128, 400, 20);
    const player = new BeePlayer(40, 40, 40, 40);
    const system = solidWorld(player, [ground]);
    let landed = false;
    for (let frame = 0; frame < 120; frame++) {
        player.update(1 / 60, null, null);
        system.run();
        if (player.isGrounded) landed = true;
        if (landed) {
            assert(player.isGrounded, `#10 grounded lost at frame ${frame}`);
            assert(player.worldY === 88, `#10 jitter at frame ${frame}: ${player.worldY}`);
        }
    }
    assert(landed, '#10 the player lands');
    player.jump();
    assert(player.vy < 0, '#10 a grounded player can jump');
    player.update(1 / 60, null, null);
    system.run();
    assert(!player.isGrounded && player.worldY < 88, '#10 the jump leaves the ground');
}

// #10: tolerance across a hash cell boundary, and what must not ground
{
    const ground = new BeePlatform(0, 128, 200, 20);
    const near = new BeeEntity(40, 103.8, 24, 24);
    solidWorld(near, [ground]).run();
    assert(near.isGrounded && near.worldY === 104, '#10 hair above the surface snaps');

    const above = new BeeEntity(40, 102, 24, 24);
    assert(above.resolvePlatformCollision(ground) === false && !above.isGrounded, 'a real gap is not ground');

    const rising = new BeeEntity(40, 104, 24, 24);
    rising.vy = -100;
    assert(rising.resolvePlatformCollision(ground) === false && !rising.isGrounded, 'rising is not grounded');

    const beside = new BeeEntity(200, 104, 24, 24);
    assert(beside.resolvePlatformCollision(ground) === false && !beside.isGrounded, 'corner touch is not ground');
}

// #9: rising into the top corner of a tall step never ends under it
{
    const step = new BeePlatform(100, 100, 200, 200);
    const mover = new BeeEntity(79, 62, 24, 40); // 3px in from the side, feet 2px under the top
    mover.vx = 220;
    mover.vy = -200;
    mover.resolvePlatformCollision(step);
    assert(mover.worldY === 60, `#9 lifted onto the ledge: ${mover.worldY}`);
    assert(mover.vy === -200, '#9 the jump keeps its speed');
}

// #9: full jump against a step, wall first and ledge after
{
    const floor = new BeePlatform(0, 300, 400, 20);
    for (let height = 20; height <= 90; height++) {
        const step = new BeePlatform(120, 300 - height, 200, height);
        const player = new BeePlayer(80, 260, 40, 40);
        const system = solidWorld(player, [floor, step]);
        for (let frame = 0; frame < 120; frame++) {
            player.vx = player.speed;
            if (frame === 2) player.jump();
            player.update(1 / 60, null, null);
            system.run();
            assert(player.worldY <= 260, `#9 under the floor, step ${height}, frame ${frame}`);
            const inside = player.collidesWith(step);
            assert(!inside, `#9 inside the step ${height} at frame ${frame}`);
            if (player.worldX > 200) break;
        }
    }
}

// #9: a head clip on an edge slides past instead of catching
{
    const ledge = new BeePlatform(100, 100, 100, 20);
    const left = new BeeEntity(79, 112, 24, 40);
    left.vy = -300;
    left.resolvePlatformCollision(ledge);
    assert(left.worldX === 76 && left.vy === -300, '#9 pushed off the left edge');

    const right = new BeeEntity(197, 112, 24, 40);
    right.vx = 100; // moving away: must not jump to the other side of the platform
    right.vy = -300;
    right.resolvePlatformCollision(ledge);
    assert(right.worldX === 200 && right.vy === -300, '#9 pushed off the right edge');
}

// A real hit from below still stops the jump
{
    const ledge = new BeePlatform(100, 100, 100, 20);
    const mover = new BeeEntity(130, 115, 24, 40);
    mover.vy = -300;
    mover.resolvePlatformCollision(ledge);
    assert(mover.worldY === 120 && mover.vy === 0, 'ceiling hit');
}

console.log('BeePlatform collision tests ok');
