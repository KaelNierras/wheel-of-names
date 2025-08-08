import { useRef, useEffect, useState } from 'react';

type WheelProps = {
    names: string[];
    spinning: boolean;
    onStop: (winner: string) => void;
};

const CANVAS_SIZE = 400;

const Wheel = ({ names, spinning, onStop }: WheelProps) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const requestRef = useRef<number>(0);
    const [imageUrl, setImageUrl] = useState<string>('');

    // Helper to get or create an offscreen canvas
    const getCanvas = () => {
        if (!canvasRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = CANVAS_SIZE;
            canvas.height = CANVAS_SIZE;
            canvasRef.current = canvas;
        }
        return canvasRef.current;
    };

    const draw = (rotation: number) => {
        const canvas = getCanvas();
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);

        if (names.length === 0) {
            ctx.fillStyle = '#eee';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = '#888';
            ctx.font = '20px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('No names to spin!', width / 2, height / 2);
        } else {
            const radius = width / 2;
            const anglePerSlice = (2 * Math.PI) / names.length;
            const fontSize = Math.max(10, Math.min(20, 60 / names.length));

            names.forEach((name, i) => {
                const startAngle = i * anglePerSlice + rotation * (Math.PI / 180);
                const endAngle = startAngle + anglePerSlice;
                ctx.beginPath();
                ctx.moveTo(radius, radius);
                ctx.arc(radius, radius, radius, startAngle, endAngle);
                ctx.fillStyle = `hsl(${(i * 360) / names.length}, 80%, 60%)`;
                ctx.fill();
                ctx.save();
                ctx.translate(radius, radius);
                ctx.rotate(startAngle + anglePerSlice / 2);
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'black';
                ctx.font = `${fontSize}px sans-serif`;
                ctx.fillText(name, radius - 10, 0);
                ctx.restore();
            });

            // Draw arrow
            ctx.save();
            ctx.fillStyle = 'green';
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            const arrowX = radius;
            const arrowY = 0;
            const arrowSize = 15;
            ctx.beginPath();
            ctx.moveTo(arrowX, arrowY + arrowSize);
            ctx.lineTo(arrowX - arrowSize / 2, arrowY);
            ctx.lineTo(arrowX + arrowSize / 2, arrowY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Update image URL
        setImageUrl(canvas.toDataURL());
    };

    const spinWheel = () => {
        let angle = Math.random() * 360;
        let velocity = 20;

        const animate = () => {
            angle += velocity;
            velocity *= 0.97;
            draw(angle % 360);
            if (velocity > 0.1) {
                requestRef.current = requestAnimationFrame(animate);
            } else {
                const currentRotation = angle % 360;
                const targetAngle = 270;
                const relativeAngle = (targetAngle - currentRotation + 360) % 360;
                const winnerIndex = Math.floor(relativeAngle / (360 / names.length)) % names.length;
                onStop(names[winnerIndex]);
            }
        };

        animate();
    };

    useEffect(() => {
        draw(0);
        // eslint-disable-next-line
    }, [names]);

    useEffect(() => {
        if (spinning && names.length > 0) spinWheel();
        // eslint-disable-next-line
    }, [spinning, names]);

    return (
        imageUrl ? (
            <img
                src={imageUrl}
                alt="Wheel"
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                style={{ display: 'block' }}
            />
        ) : null
    );
};

export default Wheel;
