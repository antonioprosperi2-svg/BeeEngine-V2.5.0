import { BeePhysicsWorld } from '../src/physics/BeePhysicsWorld.js';
import { BeeTransform } from '../src/core/BeeTransform.js';

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function body(world, options) {
    return world.createBody({
        transform: new BeeTransform({ x: options.x, y: options.y }),
        type: options.type,
        shape: { type: 'box', width: options.width, height: options.height },
        isTrigger: options.isTrigger === true,
        fixedRotation: true,
        restitution: 0,
        gravityScale: options.gravityScale == null ? 1 : options.gravityScale,
        vx: options.vx || 0
    });
}

{
    const world = new BeePhysicsWorld();
    const floor = body(world, { x: 0, y: 200, width: 200, height: 40, type: 'static', gravityScale: 0 });
    const box = body(world, { x: 0, y: 0, width: 20, height: 20, type: 'dynamic' });
    for (let i = 0; i < 240; i++) world.step(1 / 60);
    const floorTop = floor.pose.y - 20;
    const bottom = box.pose.y + 10;
    assert(bottom <= floorTop + 4, `il fondo supera il pavimento: ${bottom} contro ${floorTop}`);
    assert(bottom >= floorTop - 2, `la scatola non si è appoggiata: ${bottom} contro ${floorTop}`);
    assert(box.isGrounded === true, 'a terra isGrounded è true');
}

{
    const world = new BeePhysicsWorld();
    const box = body(world, { x: 0, y: 0, width: 20, height: 20, type: 'dynamic' });
    const floor = body(world, { x: 2000, y: 0, width: 40, height: 40, type: 'static', gravityScale: 0 });
    const hit = world.queryPoint(0, 0);
    assert(hit.length === 1 && hit[0] === box, 'queryPoint trova il corpo prima di qualunque step');
    assert(!hit.includes(floor), 'un pavimento lontano non entra nella query');

    const wide = body(world, { x: 0, y: 200, width: 800, height: 40, type: 'static', gravityScale: 0 });
    wide.readPose();
    wide.computeAABB();
    const above = world.queryPoint(0, wide.aabb.y - 1);
    assert(!above.includes(wide), 'appena sopra un pavimento largo il pavimento non c\'è');
    const onFloor = world.queryPoint(0, wide.aabb.y + 1);
    assert(onFloor.includes(wide), 'un punto dentro il pavimento lo trova');
}

{
    const world = new BeePhysicsWorld();
    const begins = [];
    const ends = [];
    world.onBeginOverlap = (a, b) => begins.push([a, b]);
    world.onEndOverlap = (a, b) => ends.push([a, b]);

    const sensor = body(world, {
        x: 0, y: 0, width: 40, height: 40, type: 'static', isTrigger: true, gravityScale: 0
    });
    const mover = body(world, {
        x: -80, y: 0, width: 10, height: 10, type: 'dynamic', gravityScale: 0
    });

    mover.transform.x = 0;
    world.step(1 / 60);
    world.step(1 / 60);
    assert(begins.length === 1, 'onBeginOverlap una volta all\'ingresso');
    assert(ends.length === 0, 'dentro il trigger non c\'è ancora una fine');

    mover.transform.x = 200;
    world.step(1 / 60);
    world.step(1 / 60);
    assert(ends.length === 1, 'onEndOverlap una volta all\'uscita');
    assert(begins.length === 1, 'l\'uscita non riapre l\'overlap');
}

{
    const world = new BeePhysicsWorld();
    let ends = 0;
    world.onBeginOverlap = () => {};
    world.onEndOverlap = () => { ends += 1; };
    const sensor = body(world, {
        x: 0, y: 0, width: 40, height: 40, type: 'static', isTrigger: true, gravityScale: 0
    });
    const mover = body(world, {
        x: 0, y: 0, width: 10, height: 10, type: 'dynamic', gravityScale: 0
    });
    world.step(1 / 60);
    sensor.destroy();
    assert(ends === 1, 'destroy del trigger dentro il dinamico notifica la fine');
    world.step(1 / 60);
    assert(ends === 1, 'la fine non si ripete allo step dopo');
    assert(mover.world === world, 'il dinamico resta nel mondo');
}

{
    const world = new BeePhysicsWorld();
    let begins = 0;
    world.onBeginOverlap = () => { begins += 1; };
    body(world, { x: 0, y: 0, width: 30, height: 30, type: 'static', isTrigger: true, gravityScale: 0 });
    body(world, { x: 0, y: 0, width: 30, height: 30, type: 'static', gravityScale: 0 });
    world.step(1 / 60);
    world.step(1 / 60);
    assert(begins === 1, 'due statici, uno trigger: onBeginOverlap una volta');
}

console.log('BeePhysicsWorld tests ok');
