import { useEffect, useRef, useState } from 'react';
import { PROCESS_STATES } from '../engine/process';

/**
 * Interactive 60fps 3D Isometric Hardware Motherboard Renderer
 * Features:
 *  1. Subtle interactive 3D perspective tilt on mouse movement + hover tooltips
 *  2. 3D Fly-Across animations (Ready -> CPU) & Completion pop
 *  3. Preemption Context-Switch Amber Spark ring on CPU socket
 *  4. 3D Padlock on Disk Platter for Hold/Need File locks & Deadlocks
 *  5. 5 3D RAM DIMM modules + CPU Load Bar
 */
export default function HardwareBoard3D({ state, fsState, theme, isPlaying }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ state, fsState, theme, isPlaying });
  const interactionRef = useRef({
    mouseX: 0,
    mouseY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    tiltX: 0,
    tiltY: 0,
    hoverZone: null,
  });

  // Track tick-to-tick CPU transitions for fly-in, completion & preemption sparks
  const fxRef = useRef({
    prevRunningId: null,
    prevCompletedCount: 0,
    flyProgress: 1,
    flyProc: null,
    preemptSpark: 0,
    donePop: 0,
    doneProcId: null,
  });

  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    const prev = stateRef.current.state;
    const prevRunning = prev?.processes?.find((p) => p.state === PROCESS_STATES.RUNNING);
    const nextRunning = state.processes.find((p) => p.state === PROCESS_STATES.RUNNING);
    const prevDoneCount =
      prev?.processes?.filter((p) => p.state === PROCESS_STATES.TERMINATED).length || 0;
    const nextDoneCount = state.processes.filter(
      (p) => p.state === PROCESS_STATES.TERMINATED
    ).length;

    // Detect newly dispatched process -> trigger 3D fly-across into CPU
    if (nextRunning && nextRunning.id !== prevRunning?.id) {
      fxRef.current.flyProgress = 0;
      fxRef.current.flyProc = nextRunning;
    }

    // Detect preemption (previous running job went back to READY instead of TERMINATED)
    if (prevRunning && nextRunning && prevRunning.id !== nextRunning.id) {
      const oldProcNow = state.processes.find((p) => p.id === prevRunning.id);
      if (oldProcNow && oldProcNow.state === PROCESS_STATES.READY) {
        fxRef.current.preemptSpark = 1;
      }
    }

    // Detect completion pop
    if (nextDoneCount > prevDoneCount && prevRunning) {
      fxRef.current.donePop = 1;
      fxRef.current.doneProcId = prevRunning.id;
    }

    stateRef.current = { state, fsState, theme, isPlaying };
  }, [state, fsState, theme, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = null;
    let angle = 0;
    let pulsePhase = 0;
    let timeTick = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = 320;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawIsoBox = (cx, cy, w, d, h, topCol, leftCol, rightCol, strokeCol) => {
      const hw = w * 0.5;
      const hd = d * 0.5;

      ctx.beginPath();
      ctx.moveTo(cx, cy - h - hd);
      ctx.lineTo(cx + hw, cy - h);
      ctx.lineTo(cx, cy - h + hd);
      ctx.lineTo(cx - hw, cy - h);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - h);
      ctx.lineTo(cx, cy - h + hd);
      ctx.lineTo(cx, cy + hd);
      ctx.lineTo(cx - hw, cy);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + hw, cy - h);
      ctx.lineTo(cx, cy - h + hd);
      ctx.lineTo(cx, cy + hd);
      ctx.lineTo(cx + hw, cy);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();
      ctx.stroke();
    };

    const drawLabelPill = (x, y, text, bgCol, textCol, borderCol) => {
      ctx.font = '700 10px "JetBrains Mono", monospace';
      const padX = 7;
      const w = ctx.measureText(text).width + padX * 2;
      const h = 18;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
      ctx.fillStyle = bgCol;
      ctx.fill();
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
      ctx.textBaseline = 'alphabetic';
    };

    const drawPadlock = (x, y, locked, isDeadlock, strokeCol) => {
      ctx.save();
      ctx.translate(x, y);
      // Shackle
      ctx.beginPath();
      if (locked) {
        ctx.arc(0, -5, 5, Math.PI, 0, false);
      } else {
        ctx.arc(2, -7, 5, Math.PI, 0.25, false);
      }
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Lock body
      ctx.beginPath();
      ctx.roundRect(-7, -4, 14, 11, 2.5);
      let bodyFill = '#EAE5DC';
      if (isDeadlock) bodyFill = '#DC2626';
      else if (locked) bodyFill = '#F59E0B';
      ctx.fillStyle = bodyFill;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Keyhole dot
      ctx.beginPath();
      ctx.arc(0, 1.5, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = isDeadlock ? '#FFFFFF' : '#18181B';
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = () => {
      const { state: sim, fsState: fs, theme: curTheme, isPlaying: playing } = stateRef.current;
      const inter = interactionRef.current;
      const fx = fxRef.current;
      const dark = curTheme === 'dark';
      const W = canvas.clientWidth || 520;
      const H = 320;

      ctx.clearRect(0, 0, W, H);

      // Smoothly interpolate mouse tilt + animation effects
      inter.tiltX += (inter.targetTiltX - inter.tiltX) * 0.1;
      inter.tiltY += (inter.targetTiltY - inter.tiltY) * 0.1;
      if (fx.flyProgress < 1) fx.flyProgress = Math.min(1, fx.flyProgress + 0.07);
      if (fx.preemptSpark > 0) fx.preemptSpark = Math.max(0, fx.preemptSpark - 0.035);
      if (fx.donePop > 0) fx.donePop = Math.max(0, fx.donePop - 0.03);

      const running = sim.processes.find((p) => p.state === PROCESS_STATES.RUNNING);
      const readyProcs = sim.processes.filter((p) => p.state === PROCESS_STATES.READY);
      const waitingMem = sim.processes.filter((p) => p.state === PROCESS_STATES.WAITING_MEMORY);
      const deadlocked = sim.processes.filter((p) => p.state === PROCESS_STATES.BLOCKED_DEADLOCK);
      const hasDeadlock = sim.deadlockInfo?.hasDeadlock;

      timeTick += 0.04;
      const fanSpeed = running ? (playing ? 0.17 : 0.06) : 0.01;
      angle += fanSpeed;
      pulsePhase = (pulsePhase + (running || hasDeadlock ? 0.028 : 0.01)) % 1;

      const palette = dark
        ? {
            pcbTop: '#24221E',
            pcbLeft: '#1A1815',
            pcbRight: '#141210',
            stroke: '#403A33',
            trace: '#4B453D',
            text: '#F4F1EA',
            muted: '#A1A1AA',
            cpuTop: '#2D2A24',
            cpuLeft: '#211F1B',
            cpuRight: '#191714',
            ramEmpty: '#302D27',
            pillBg: '#18181B',
          }
        : {
            pcbTop: '#E8E3D9',
            pcbLeft: '#D6D0C4',
            pcbRight: '#C4BEB0',
            stroke: '#18181B',
            trace: '#B8B0A0',
            text: '#18181B',
            muted: '#52525B',
            cpuTop: '#FCFBF8',
            cpuLeft: '#E2DDD2',
            cpuRight: '#CFC9BC',
            ramEmpty: '#EAE5DC',
            pillBg: '#FFFFFF',
          };

      const midX = W * 0.5 + inter.tiltX * 8;
      const midY = H * 0.53 + inter.tiltY * 5;

      // 1. 3D Motherboard Base Slab
      drawIsoBox(
        midX,
        midY + 28,
        Math.min(W * 0.92, 515),
        186,
        14,
        palette.pcbTop,
        palette.pcbLeft,
        palette.pcbRight,
        palette.stroke
      );

      const ramPos = { x: midX - Math.min(W * 0.28, 150), y: midY - 2 };
      const cpuPos = { x: midX, y: midY + 4 };
      const diskPos = { x: midX + Math.min(W * 0.28, 150), y: midY - 2 };

      // 2. Copper & Cobalt-Accent Data Buses (RAM <-> CPU <-> DISK)
      const drawTrace = (x1, y1, x2, y2, activeCol, dashed = false) => {
        ctx.save();
        if (dashed) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) / 2, y1 + 14);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = activeCol || palette.trace;
        ctx.lineWidth = activeCol ? 3 : 2;
        ctx.stroke();
        ctx.restore();
      };

      const ramActiveCol = waitingMem.length > 0 ? '#F59E0B' : running ? '#2563EB' : null;
      const diskActiveCol = hasDeadlock
        ? '#DC2626'
        : running && running.heldFile !== 'none'
        ? '#F59E0B'
        : null;

      drawTrace(ramPos.x + 28, ramPos.y + 8, cpuPos.x - 36, cpuPos.y + 8, ramActiveCol);
      drawTrace(
        cpuPos.x + 36,
        cpuPos.y + 8,
        diskPos.x - 30,
        diskPos.y + 8,
        diskActiveCol,
        hasDeadlock
      );

      // Animated data packets on RAM -> CPU bus (subtle cobalt accent on bus packet)
      if (running || waitingMem.length > 0) {
        const pX = ramPos.x + 28 + (cpuPos.x - 36 - (ramPos.x + 28)) * pulsePhase;
        const pY = ramPos.y + 8 + Math.sin(pulsePhase * Math.PI) * 10;
        ctx.beginPath();
        ctx.arc(pX, pY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = waitingMem.length > 0 ? '#F59E0B' : '#2563EB';
        ctx.fill();
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Animated File Lock packet on CPU <-> Disk bus
      if (hasDeadlock || (running && running.heldFile !== 'none')) {
        const dir = hasDeadlock ? 1 - pulsePhase : pulsePhase;
        const dX = cpuPos.x + 36 + (diskPos.x - 30 - (cpuPos.x + 36)) * dir;
        const dY = cpuPos.y + 8 + Math.sin(dir * Math.PI) * 10;
        ctx.beginPath();
        ctx.arc(dX, dY, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = hasDeadlock ? '#DC2626' : '#F59E0B';
        ctx.fill();
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 3. 3D RAM DIMM Modules (Mem KB visualization)
      const blocks = sim.memoryBlocks || [];
      let totalAllocatedKB = 0;
      blocks.forEach((b, idx) => {
        const owner = sim.processes.find((p) => p.id === b.processId);
        if (owner) totalAllocatedKB += owner.memoryRequired;
        const bx = ramPos.x - 28 + idx * 14;
        const by = ramPos.y - 16 + idx * 8;
        const fillRatio = b.processId ? (b.size - b.free) / b.size : 0;
        const height = 18 + Math.round(fillRatio * 26);
        const col = owner ? owner.color.bar : palette.ramEmpty;

        drawIsoBox(
          bx,
          by,
          18,
          11,
          height,
          col,
          palette.cpuLeft,
          palette.cpuRight,
          inter.hoverZone === 'ram' ? '#2563EB' : palette.stroke
        );
      });

      if (waitingMem.length > 0) {
        drawLabelPill(
          ramPos.x,
          ramPos.y - 70,
          `RAM FULL: ${waitingMem[0].id} (${waitingMem[0].memoryRequired}KB) WAIT`,
          '#F59E0B',
          '#18181B',
          '#18181B'
        );
      } else if (running) {
        drawLabelPill(
          ramPos.x,
          ramPos.y - 70,
          `${running.id} MEM: ${running.memoryRequired}KB (${running.allocatedBlockId || 'OK'})`,
          '#ECFDF5',
          '#064E3B',
          '#10B981'
        );
      } else if (totalAllocatedKB > 0) {
        drawLabelPill(
          ramPos.x,
          ramPos.y - 70,
          `RAM USED: ${totalAllocatedKB} KB`,
          palette.pillBg,
          palette.text,
          palette.stroke
        );
      }

      drawLabelPill(
        ramPos.x,
        H - 18,
        'RAM SLOTS (Mem KB)',
        palette.pillBg,
        palette.text,
        palette.stroke
      );

      // 4. 3D Ready Queue Tray
      if (readyProcs.length > 0) {
        readyProcs.slice(0, 4).forEach((rp, idx) => {
          const qx = cpuPos.x - 42 + idx * 28;
          const qy = cpuPos.y - 56 + Math.sin(timeTick + idx) * 2;
          drawIsoBox(
            qx,
            qy,
            22,
            12,
            11,
            rp.color.bar,
            palette.cpuLeft,
            palette.cpuRight,
            palette.stroke
          );
          ctx.fillStyle = '#18181B';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(rp.id, qx, qy - 11);
        });
        drawLabelPill(
          cpuPos.x,
          cpuPos.y - 94,
          `READY QUEUE: ${readyProcs.map((p) => p.id).join(', ')}`,
          palette.pillBg,
          palette.text,
          '#2563EB'
        );
      }

      // 5. 3D CPU Socket + Spinning Cooling Fan + Thermal Load Meter
      const cpuHeight = running ? 28 : 20;
      const cpuTopColor = hasDeadlock
        ? '#FEE2E2'
        : running
        ? '#ECFDF5'
        : palette.cpuTop;

      drawIsoBox(
        cpuPos.x,
        cpuPos.y + 10,
        92,
        54,
        cpuHeight,
        cpuTopColor,
        palette.cpuLeft,
        palette.cpuRight,
        hasDeadlock ? '#DC2626' : inter.hoverZone === 'cpu' ? '#2563EB' : palette.stroke
      );

      // Preemption Context-Switch Amber Spark Ring
      const fanCenterY = cpuPos.y + 10 - cpuHeight;
      if (fx.preemptSpark > 0) {
        ctx.save();
        ctx.translate(cpuPos.x, fanCenterY);
        ctx.scale(1, 0.58);
        ctx.beginPath();
        ctx.arc(0, 0, 32 + (1 - fx.preemptSpark) * 16, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(245, 158, 11, ${fx.preemptSpark})`;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
        drawLabelPill(
          cpuPos.x,
          fanCenterY - 46,
          'PREEMPTION SWITCH!',
          '#F59E0B',
          '#18181B',
          '#18181B'
        );
      } else if (fx.donePop > 0 && fx.doneProcId) {
        drawLabelPill(
          cpuPos.x,
          fanCenterY - 46 - (1 - fx.donePop) * 14,
          `${fx.doneProcId} COMPLETED ✓`,
          '#10B981',
          '#18181B',
          '#18181B'
        );
      }

      // Cooling Fan
      ctx.save();
      ctx.translate(cpuPos.x, fanCenterY);
      ctx.scale(1, 0.58);

      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#18181B' : '#27272A';
      ctx.fill();
      ctx.strokeStyle = hasDeadlock ? '#DC2626' : running ? '#10B981' : '#71717A';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const a = angle + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 22, a, a + 0.55);
        ctx.closePath();
        ctx.fillStyle = hasDeadlock
          ? '#EF4444'
          : running
          ? running.color.bar
          : '#71717A';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.restore();

      // Active Running Process Cube with 3D Fly-In Arc from Ready Tray
      if (running) {
        const tFly = fx.flyProgress;
        const startX = cpuPos.x - 24;
        const startY = cpuPos.y - 54;
        const targetX = cpuPos.x;
        const targetY = fanCenterY - 22 + Math.sin(timeTick * 1.4) * 3;
        const cubeX = startX + (targetX - startX) * tFly;
        const cubeY =
          startY + (targetY - startY) * tFly - Math.sin(tFly * Math.PI) * 18;

        drawIsoBox(
          cubeX,
          cubeY,
          36,
          20,
          14,
          running.color.bar,
          palette.cpuLeft,
          palette.cpuRight,
          palette.stroke
        );
        ctx.fillStyle = '#18181B';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(running.id, cubeX, cubeY - 12);
      }

      // CPU Thermal / Progress Bar directly under CPU socket
      const cpuLoadPct = running
        ? (running.burstTime - running.remainingTime) / running.burstTime
        : 0;
      ctx.fillStyle = palette.ramEmpty;
      ctx.fillRect(cpuPos.x - 26, cpuPos.y + 34, 52, 4);
      ctx.fillStyle = hasDeadlock ? '#DC2626' : '#10B981';
      ctx.fillRect(cpuPos.x - 26, cpuPos.y + 34, 52 * cpuLoadPct, 4);

      let cpuBottomLabel = 'CPU CORE (IDLE)';
      if (hasDeadlock) {
        cpuBottomLabel = `DEADLOCK (${deadlocked.map((p) => p.id).join('↔')})`;
      } else if (running) {
        cpuBottomLabel = `CPU: ${running.id} (${running.remainingTime}s)`;
      }
      drawLabelPill(
        cpuPos.x,
        H - 18,
        cpuBottomLabel,
        hasDeadlock ? '#FEE2E2' : palette.pillBg,
        hasDeadlock ? '#7F1D1D' : palette.text,
        hasDeadlock ? '#DC2626' : palette.stroke
      );

      // 6. 3D Rotating Magnetic Disk Platter + 3D Padlock
      drawIsoBox(
        diskPos.x,
        diskPos.y + 8,
        78,
        44,
        16,
        palette.cpuTop,
        palette.cpuLeft,
        palette.cpuRight,
        hasDeadlock ? '#DC2626' : inter.hoverZone === 'disk' ? '#2563EB' : palette.stroke
      );

      const platterY = diskPos.y + 8 - 16;
      ctx.save();
      ctx.translate(diskPos.x, platterY);
      ctx.scale(1, 0.58);

      const totalBlocks = fs?.diskBlocks?.length || 32;
      const usedBlocks = fs?.diskBlocks?.filter((b) => b.fileName !== null).length || 0;
      const sectors = 12;
      const filledSectors = Math.round((usedBlocks / totalBlocks) * sectors);

      for (let s = 0; s < sectors; s++) {
        const a1 = angle * 0.25 + (s * Math.PI * 2) / sectors;
        const a2 = a1 + (Math.PI * 2) / sectors - 0.12;
        ctx.beginPath();
        ctx.arc(0, 0, 22, a1, a2);
        ctx.arc(0, 0, 10, a2, a1, true);
        ctx.closePath();
        ctx.fillStyle =
          hasDeadlock && s % 2 === 0
            ? '#DC2626'
            : s < filledSectors
            ? '#10B981'
            : palette.ramEmpty;
        ctx.fill();
        ctx.strokeStyle = palette.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 3D File Lock Padlock hovering over disk platter
      const fileLocked = Boolean(
        hasDeadlock || (running && running.heldFile && running.heldFile !== 'none')
      );
      drawPadlock(diskPos.x + 24, platterY - 18, fileLocked, hasDeadlock, palette.stroke);

      if (hasDeadlock && deadlocked.length > 0) {
        const d0 = deadlocked[0];
        drawLabelPill(
          diskPos.x,
          diskPos.y - 70,
          `LOCKED: ${d0.heldFile} ↔ NEEDS: ${d0.neededFile}`,
          '#FEE2E2',
          '#7F1D1D',
          '#DC2626'
        );
      } else if (running && (running.heldFile !== 'none' || running.neededFile !== 'none')) {
        const holdTxt = running.heldFile !== 'none' ? `HOLD: ${running.heldFile}` : '';
        const needTxt = running.neededFile !== 'none' ? ` | NEED: ${running.neededFile}` : '';
        drawLabelPill(
          diskPos.x,
          diskPos.y - 70,
          `${holdTxt}${needTxt}`.trim(),
          '#FEF3C7',
          '#78350F',
          '#F59E0B'
        );
      }

      drawLabelPill(
        diskPos.x,
        H - 18,
        `DISK ${usedBlocks}/${totalBlocks} (Hold/Need)`,
        palette.pillBg,
        palette.text,
        palette.stroke
      );

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x / rect.width - 0.5) * 2;
    const ny = (y / rect.height - 0.5) * 2;
    interactionRef.current.targetTiltX = nx;
    interactionRef.current.targetTiltY = ny;

    const { state: sim, fsState: fs } = stateRef.current;
    if (x < rect.width * 0.34) {
      interactionRef.current.hoverZone = 'ram';
      const usedBlocks = sim.memoryBlocks.filter((b) => b.processId !== null);
      setTooltip(
        usedBlocks.length > 0
          ? `RAM Blocks: ${usedBlocks.map((b) => `${b.id}=${b.processId}`).join(', ')}`
          : 'RAM Slots (B1–B5): All 1700 KB Free'
      );
    } else if (x > rect.width * 0.66) {
      interactionRef.current.hoverZone = 'disk';
      const used = fs?.diskBlocks?.filter((b) => b.fileName !== null).length || 0;
      setTooltip(`Disk (${fs?.mode}): ${used}/32 blocks used • ${fs?.files?.length || 0} files`);
    } else {
      interactionRef.current.hoverZone = 'cpu';
      const running = sim.processes.find((p) => p.state === PROCESS_STATES.RUNNING);
      setTooltip(
        running
          ? `CPU Core: Running ${running.id} (${running.remainingTime}s left, Prio ${running.priority})`
          : `CPU Core Idle (${sim.algorithm} ready)`
      );
    }
  };

  const handleMouseLeave = () => {
    interactionRef.current.targetTiltX = 0;
    interactionRef.current.targetTiltY = 0;
    interactionRef.current.hoverZone = null;
    setTooltip(null);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl border-2 border-navy-ink bg-light-surface-container-low">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-clay-border bg-clay-white">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              state.deadlockInfo?.hasDeadlock
                ? 'bg-[#DC2626] animate-ping'
                : isPlaying
                ? 'bg-[#10B981] animate-pulse'
                : 'bg-[#2563EB]'
            }`}
          />
          <span className="font-mono text-[11px] font-bold text-navy-ink uppercase tracking-wider">
            Interactive 3D Motherboard
          </span>
        </div>
        <span className="font-mono text-[11px] font-bold text-light-on-surface-variant truncate max-w-[260px]">
          {tooltip || 'Move cursor to tilt & inspect RAM / CPU / Disk'}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="block w-full cursor-crosshair"
      />
    </div>
  );
}
