import { useRef, useState, useEffect } from 'react';
import {
  Stage,
  Layer,
  Text,
  Rect,
  Group,
  Image as KonvaImage,
} from 'react-konva';
import { useGameStore } from '../store/useGameStore';
import type { Device } from '../store/useGameStore';
import Konva from 'konva';

const VIRTUAL_WIDTH = 2000;
const VIRTUAL_HEIGHT = 1500;

// KOMPONEN PEMBANTU: Merender gambar PNG secara dinamis
const DeviceNode = ({
  device,
  updatePos,
  removeDev,
}: {
  device: Device;
  updatePos: (id: string, x: number, y: number) => void;
  removeDev: (id: string) => void;
}) => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    const statusSuffix = device.status === 'online' ? '_on' : '_off';
    img.src = `/${device.type}${statusSuffix}.png`;

    img.onload = () => setImage(img);
  }, [device.type, device.status]);

  return (
    <Group
      x={device.x}
      y={device.y}
      draggable
      onDragEnd={(e) => updatePos(device.id, e.target.x(), e.target.y())}
      onDblClick={() => removeDev(device.id)}
      onDblTap={() => removeDev(device.id)}
    >
      {image && (
        <KonvaImage
          image={image}
          width={80}
          height={80}
          offsetX={40} // Titik pusat gambar ada di tengah
          offsetY={40}
          shadowColor="black"
          shadowBlur={10}
          shadowOpacity={0.3}
        />
      )}
      {/* Label teks di bawah gambar */}
      <Text
        text={device.type.toUpperCase()}
        fill="white"
        fontSize={16}
        fontStyle="bold"
        align="center"
        width={100}
        offsetX={50}
        offsetY={-35}
      />
    </Group>
  );
};

export default function Workspace() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [stageConfig, setStageConfig] = useState({ scale: 1, x: 0, y: 0 });
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [isGrabbing, setIsGrabbing] = useState(false);

  // Tarik fungsi aksi dari Zustand
  const devices = useGameStore((state) => state.devices);
  const addDevice = useGameStore((state) => state.addDevice);
  const updateDevicePosition = useGameStore(
    (state) => state.updateDevicePosition
  );
  const removeDevice = useGameStore((state) => state.removeDevice);

  // 1. Eksekutor Dimensi & Pemuat Gambar Latar
  useEffect(() => {
    const img = new window.Image();
    img.src = '/bg_grid.png';
    img.onload = () => setBgImage(img);

    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // 2. Algoritma Zoom
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = e.target.getStage();

    if (!stage) return;

    const oldScale = stage.scaleX();

    const pointer = stage.getPointerPosition() || {
      x: dimensions.width / 2,
      y: dimensions.height / 2,
    };

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const scaleBy = 1.1;
    let newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    newScale = Math.max(0.5, Math.min(newScale, 2));

    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };

    setStageConfig({ scale: newScale, ...newPos });
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        cursor: 'default',
      }}
      // CEGATAN DRAG HTML KE KANVAS
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const rawType = e.dataTransfer.getData('deviceType');
        if (!rawType || !stageRef.current) return;

        // Paksa konversi ke huruf kecil agar cocok dengan DeviceType Zustand
        const type = rawType.toLowerCase() as 'pc' | 'switch' | 'router';

        stageRef.current.setPointersPositions(e);
        const pointer = stageRef.current.getPointerPosition();
        if (!pointer) return;

        const scale = stageRef.current.scaleX();
        const stageX = stageRef.current.x();
        const stageY = stageRef.current.y();

        // Rumus Inversi Matriks Koordinat
        const virtualX = (pointer.x - stageX) / scale;
        const virtualY = (pointer.y - stageY) / scale;

        // Eksekusi pelemparan data ke Zustand
        addDevice({
          id: Date.now().toString(),
          type: type,
          x: virtualX,
          y: virtualY,
        });
      }}
    >
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        scaleX={stageConfig.scale}
        scaleY={stageConfig.scale}
        x={stageConfig.x}
        y={stageConfig.y}
        onWheel={handleWheel}
        draggable
        dragBoundFunc={(pos) => {
          const boundX = Math.max(
            Math.min(pos.x, 0),
            dimensions.width - VIRTUAL_WIDTH * stageConfig.scale
          );
          const boundY = Math.max(
            Math.min(pos.y, 0),
            dimensions.height - VIRTUAL_HEIGHT * stageConfig.scale
          );
          setStageConfig((prev) => ({ ...prev, x: boundX, y: boundY }));
          return { x: boundX, y: boundY };
        }}
        style={{ cursor: isGrabbing ? 'grabbing' : 'grab' }}
        onMouseDown={() => setIsGrabbing(true)}
        onMouseUp={() => setIsGrabbing(false)}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={VIRTUAL_WIDTH}
            height={VIRTUAL_HEIGHT}
            fillPatternImage={bgImage || undefined}
            fillPatternRepeat="repeat"
          />

          <Text
            text={`[ ARENA VIRTUAL: ${VIRTUAL_WIDTH}x${VIRTUAL_HEIGHT} ]\nScroll = Zoom | Klik Kiri & Seret = Pan`}
            x={20}
            y={20}
            fontSize={24}
            fill="#1E3544"
            opacity={0.5}
          />

          {/* EKSEKUSI PEMANGGILAN KOMPONEN GAMBAR DI SINI */}
          {devices.map((device) => (
            <DeviceNode
              key={device.id}
              device={device}
              updatePos={updateDevicePosition}
              removeDev={removeDevice}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
