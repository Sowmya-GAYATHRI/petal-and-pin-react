import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
export default function Toast() { const { toast } = useStore(); return <AnimatePresence>{toast && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 24, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 12, x: '-50%' }}><Heart size={15} fill="currentColor"/> {toast}</motion.div>}</AnimatePresence>; }
