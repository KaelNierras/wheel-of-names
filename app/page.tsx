'use client';

import { useState, useCallback } from 'react';
import Wheel from '@/components/Wheel';
import NameInput from '@/components/NameInput';
import { Button } from "@/components/ui/button";
import LabelWithCount from '@/components/LabelWithCount';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useWindowSize } from 'react-use'
import Confetti from 'react-confetti'

export default function Home() {
    const [activeTab, setActiveTab] = useState('entries');
    const [names, setNames] = useState<string[]>([]);
    const [textInput, setTextInput] = useState<string>('');
    const [spinning, setSpinning] = useState(false);
    const [winner, setWinner] = useState<string | null>(null);
    const [winners, setWinners] = useState<string[]>([]);
    const { width, height } = useWindowSize()

    const handleTextInputChange = useCallback((text: string) => {
        setTextInput(text);

        // Split by newlines, trim, and filter empty lines
        const nameList = text
            .split('\n')
            .map(name => name.trim())
            .filter(name => name.length > 0);

        setNames(nameList);
    }, []);

    const handleImportTxt = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            // Split by newlines, trim, and filter empty lines
            const importedNames = text
                .split(/\r?\n/)
                .map(name => name.trim())
                .filter(name => name.length > 0);

            // If there is existing data in NameInput, append imported names
            if (textInput.trim().length > 0) {
                const existingNames = textInput
                    .split('\n')
                    .map(name => name.trim())
                    .filter(name => name.length > 0);
                // Merge and deduplicate
                const mergedNames = Array.from(new Set([...existingNames, ...importedNames]));
                setNames(mergedNames);
                setTextInput(mergedNames.join('\n'));
            } else {
                setNames(importedNames);
                setTextInput(importedNames.join('\n'));
            }
        };
        reader.readAsText(file);
        // Reset input so same file can be uploaded again
        e.target.value = '';
    };

    const handleSpin = () => {
        setWinner(null);
        setSpinning(true);
    };

    const handleStop = (winnerName: string) => {
        setSpinning(false);
        setWinner(winnerName);
        setWinners((prevWinners) => [...prevWinners, winnerName]);
    };

    return (
        <div className="flex flex-col items-center bg-gradient-to-br from-purple-100 to-blue-100 min-h-screen">
            <h1 className="text-xl font-bold text-white bg-primary w-full p-2 px-5">Wheel of Names</h1>
            {
                winner && <Confetti
                    width={width}
                    height={height}
                    recycle={false}
                />
            }
            <div className="flex flex-col md:flex-row items-center gap-8 w-full max-w-4xl bg-white p-6">
                <div className="flex flex-col items-center gap-2">
                    <Button
                        onClick={handleSpin}
                        disabled={spinning || names.length < 2}
                        className="text-lg font-semibold px-6 py-2 rounded-full"
                        variant={spinning || names.length < 2 ? "secondary" : "default"}
                    >
                        {spinning ? 'Spinning...' : 'Spin the Wheel'}
                    </Button>
                    <Wheel names={names} spinning={spinning} onStop={handleStop} />
                </div>
                <div className="w-full md:w-1/2 flex flex-col items-start justify-start h-full">
                    <div className='flex flex-col gap-2 mb-4'>
                        <div className='flex gap-2'>
                            <div onClick={() => setActiveTab('entries')} className={`cursor-pointer ${activeTab === 'entries' ? 'text-primary font-bold' : 'text-gray-500'}`}>
                                <LabelWithCount label="Entries" count={names.length} />
                            </div>
                            <div onClick={() => setActiveTab('results')} className={`cursor-pointer ${activeTab === 'results' ? 'text-primary font-bold' : 'text-gray-500'}`}>
                                <LabelWithCount label="Results" count={winners.length} />
                            </div>
                        </div>

                    </div>
                    <div className="w-full flex-1 min-h-[200px] flex items-start">
                        {activeTab === 'entries' ? (
                            <div className="flex flex-col gap-4 w-full">
                                <div>
                                    <input
                                        id="import-txt"
                                        type="file"
                                        accept=".txt"
                                        style={{ display: 'none' }}
                                        onChange={handleImportTxt}
                                    />
                                    <Button
                                        variant="secondary"
                                        onClick={() => document.getElementById('import-txt')?.click()}
                                        className="text-sm px-3 py-1"
                                    >
                                        Import
                                    </Button>
                                </div>
                                <NameInput value={textInput} onChange={handleTextInputChange} />
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 gap-2 w-full overflow-auto resize-none"
                                style={{ maxHeight: '250px' }}>
                                {winners.map((name, index) => (
                                    <div key={index} className="p-2 bg-gray-100 rounded-md text-center">
                                        {name}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Dialog open={!!winner} onOpenChange={() => setWinner(null)}>
                <DialogContent className="flex flex-col items-center">
                    <DialogHeader>
                        <DialogTitle>Winner!</DialogTitle>
                    </DialogHeader>
                    <div className="text-2xl font-bold text-primary my-4">{winner}</div>
                    <DialogFooter className="flex gap-2">
                        <Button onClick={() => setWinner(null)}>Close</Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (winner) {
                                    setNames(prev => prev.filter(name => name !== winner));
                                    setTextInput(prev => prev
                                        .split('\n')
                                        .filter(name => name.trim() !== winner)
                                        .join('\n')
                                    );
                                    setWinner(null);
                                }
                            }}
                        >
                            Remove
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
