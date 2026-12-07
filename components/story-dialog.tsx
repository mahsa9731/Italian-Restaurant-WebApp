import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { BookOpenText, Leaf } from "lucide-react";

import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Dish } from "@/lib/menu";
import { storyNotes } from "@/lib/story-notes";
import { tasteGuides } from "@/lib/taste-guides";

export function StoryDialog({ dish }: { dish: Dish }) {
  const reduce = useReducedMotion();
  const guide = "storyNote" in dish ? dish : tasteGuides[dish.id];
  const storyNote = "storyNote" in dish ? dish.storyNote : storyNotes[dish.id];
  const portrait = "portrait" in dish ? dish.portrait : "/images/giulia/" + dish.id + ".webp";
  return (
    <>
      <DialogTitle className="dialog-heading">داستان {dish.name}</DialogTitle>
      <DialogDescription className="dialog-description">{dish.taste}</DialogDescription>
      <div className="story-scene">
        <motion.div
          className="story-speech"
          initial={reduce ? false : { opacity: 0, x: 9, y: 7 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: reduce ? 0 : .3, ease: "easeOut" }}
        >
          <p className="story-greeting">چاو! من جولیا مورِتی‌ام.</p>
          <p className="story-origin">{dish.history}</p>
          <p>{storyNote}</p>
          <a className="story-read-more" href={dish.historySource} target="_blank" rel="noreferrer">
            <BookOpenText size={18} aria-hidden="true" />
            <span>اگر می‌خوای بیشتر بخونی</span>
          </a>
        </motion.div>
        <section className="story-suitable">
          <h3><Leaf size={15} aria-hidden="true" /> مناسب چه سلیقه‌ای؟</h3>
          <dl className="story-taste-guide">
            <div>
              <dt>طعم و بافت</dt>
              <dd>{guide.flavor}</dd>
            </div>
            <div>
              <dt>برای انتخاب</dt>
              <dd>{guide.fit}</dd>
            </div>
          </dl>
        </section>
        <motion.figure
          className="story-host"
          initial={reduce ? false : { y: 22, rotate: 3, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 175, damping: 19, delay: reduce ? 0 : .08 }}
        >
          <motion.div
            className="story-host-art"
            initial={false}
            animate={reduce ? { rotate: 0 } : { rotate: [0, -2, 1, 0] }}
            transition={{ duration: reduce ? 0 : .85, delay: .13, ease: "easeInOut" }}
          >
            <Image
              src={portrait}
              alt={"نقاشی جولیا در حالی که " + dish.name + " را در دست دارد"}
              fill
              sizes="(min-width: 48rem) 19rem, 13.5rem"
              loading="eager"
            />
          </motion.div>
          <figcaption>جولیا مورِتی، آشپز و میزبان</figcaption>
        </motion.figure>
      </div>
    </>
  );
}
