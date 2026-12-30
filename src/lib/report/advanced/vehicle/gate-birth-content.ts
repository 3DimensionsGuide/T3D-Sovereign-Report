/**
 * What each of the 64 Gates gives a person who was born with it, and how it shows up when it is out of balance.
 *
 * Drawn from the T3D PHILOSOPHER notebook (read only): Gates 1 to 8 and the sixteen others the transit readings had
 * no source passage for were asked about on December 30, 2026, as birth-chart Gates; the rest carry the sourced
 * readings in src/lib/app/gateReadings.ts over from "the Sun is here today" to "you were born with this". No health
 * claims, no predictions.
 */

export interface GateBirthReading {
  gift: string;
  watch: string;
}

export const GATE_BIRTH: Record<number, GateBirthReading> = {
  1:  { gift: 'You have a strong drive to create, and to do it in a way that is your own.', watch: 'Overthinking and self-consciousness, which shut the flow down.' },
  2:  { gift: 'You are open to an inner sense of direction that is hard to explain and often right.', watch: 'Tunnel vision that overlooks what other people bring.' },
  3:  { gift: 'You can bring order to messy beginnings and find a new way of doing things.', watch: 'Chaos, scattered focus and low spirits while a change is still uncertain.' },
  4:  { gift: 'You look for formulas and answers, and your mind keeps working until it has one.', watch: 'Impatience, and forcing a quick fix before the answer is ready.' },
  5:  { gift: 'You are in tune with natural timing, steady rhythms and routines.', watch: 'Impatience, and pushing for a result before its time.' },
  6:  { gift: 'You have a feel for emotional friction, and for turning conflict into closeness.', watch: 'Power struggles, or shutting intimacy out altogether.' },
  7:  { gift: 'You lead by logic, pointing a group toward a future they can share.', watch: 'Self-interest, or pulling structures down for its own sake.' },
  8:  { gift: 'You lead by example, and help other people’s creative work reach the world.', watch: 'Contributing for personal gain, or asking too much of others.' },
  9:  { gift: 'You can focus on small details and take exact steps toward a goal.', watch: 'Getting lost in details that do not matter.' },
  10: { gift: 'You are here to love being yourself, and to behave like it.', watch: 'Being hard on yourself, or picking at how others behave.' },
  11: { gift: 'Ideas come to you in a steady stream, and they widen how people see things.', watch: 'Treating a passing idea as the final truth.' },
  12: { gift: 'You can put feelings into words well, when the mood and the moment are right.', watch: 'Blurting things out at the top or bottom of an emotional wave.' },
  13: { gift: 'You are a listener. People hand you their stories and their secrets.', watch: 'Being drained by carrying everyone else’s chaos.' },
  14: { gift: 'You bring ease, commitment and skill to building resources around what you love.', watch: 'Working for money that leaves you unfulfilled, or believing you do not deserve it.' },
  15: { gift: 'You accept people in all their extremes, and you have your own changing rhythm.', watch: 'Comparing yourself, or swinging to extremes without care.' },
  16: { gift: 'You bring enthusiasm to building skills and spotting what works.', watch: 'Jumping into things without the depth or means to finish them.' },
  17: { gift: 'You follow a train of thought and form clear opinions about patterns.', watch: 'Rigid opinions, shared without the detail to back them.' },
  18: { gift: 'You see what is broken in a pattern, and you want to put it right.', watch: 'Giving your power away to authority, or correcting people instead of patterns.' },
  19: { gift: 'You are sensitive to what people need in order to belong.', watch: 'Neediness, or looking after others while your own needs go unmet.' },
  20: { gift: 'You act and speak in the present moment, clearly.', watch: 'Rushing into busyness without really being there.' },
  21: { gift: 'You have the will to take charge of resources and look after them.', watch: 'Controlling everything, or using that will only for yourself.' },
  22: { gift: 'You bring grace and charm, and you listen with feeling.', watch: 'Style over substance, or losing your grace when the mood turns.' },
  23: { gift: 'You strip an idea down to what is essential and say it simply.', watch: 'Forcing an insight on people who did not ask, and being misunderstood.' },
  24: { gift: 'You turn a thought over again and again until it becomes clear.', watch: 'A mind that will not stop circling.' },
  25: { gift: 'You carry an innocent love of life that does not play favorites.', watch: 'Losing heart when life brings loss or comparison.' },
  26: { gift: 'You know how to present value, and to get a lot done with little effort.', watch: 'Bending the truth, or pushing things people do not need.' },
  27: { gift: 'You nurture people and look after the well-being of your own.', watch: 'Caring for everyone until there is nothing left for you.' },
  28: { gift: 'You are willing to take a risk for something that means something.', watch: 'Fearing that life has no purpose, and struggling for the sake of it.' },
  29: { gift: 'When you say yes, you mean it, and you stay with it.', watch: 'Saying yes by reflex, then running out of energy to keep it.' },
  30: { gift: 'You feel desire strongly, and it pulls you toward new experience.', watch: 'Being consumed by a wish, then blaming yourself when it falls short.' },
  31: { gift: 'You have a voice that people follow when they have chosen you to lead.', watch: 'Chasing status, or pushing influence nobody asked for.' },
  32: { gift: 'You sense what will last and what will not.', watch: 'Fear of failure that stops you from adapting.' },
  33: { gift: 'You step back, reflect, and turn what happened into a story worth telling.', watch: 'Hiding away out of fear, or telling a secret too early.' },
  34: { gift: 'You have raw strength and stay busy with what is truly yours to do.', watch: 'Pushing too hard, and wearing out yourself and others.' },
  35: { gift: 'You are hungry for change and new experience, and you learn a little of everything.', watch: 'Forcing progress out of impatience when the timing is off.' },
  36: { gift: 'You can walk into unfamiliar feelings and come out with experience.', watch: 'Feeling inadequate, or stirring up a crisis to feel something new.' },
  37: { gift: 'You build family, loyal friendship and fair agreements.', watch: 'Accepting unfair bargains, or going rigid when an agreement breaks.' },
  38: { gift: 'You are a fighter, and you stand up for what has meaning.', watch: 'Picking fights that have no point.' },
  39: { gift: 'You provoke people in a way that wakes them up.', watch: 'Provoking for attention, or sinking into a mood.' },
  40: { gift: 'You have the will to provide, and a real need for time alone afterward.', watch: 'Overworking, and wondering whether it was worth it.' },
  41: { gift: 'You imagine new experiences, and that is how new things begin.', watch: 'Living in a fantasy, or expecting life to match it.' },
  42: { gift: 'You help things grow, and you see a cycle through to its end.', watch: 'Pouring everything into others’ growth and none into your own.' },
  43: { gift: 'Insight comes to you all at once, and it is original.', watch: 'Speaking before people are ready, and being taken for unreasonable.' },
  44: { gift: 'You notice patterns in people and sense their potential.', watch: 'Letting an old fear decide what you do now.' },
  45: { gift: 'You gather people and resources, and speak for the group.', watch: 'Possessiveness, or demanding that everyone agree.' },
  46: { gift: 'You enjoy being in a body, and often find yourself in the right place at the right time.', watch: 'Losing the moment to the past, or to what you hoped for.' },
  47: { gift: 'You sort through the past until it makes sense.', watch: 'Forcing an answer out of confusion, and feeling weighed down by it.' },
  48: { gift: 'You have depth, and solutions that others can draw on.', watch: 'Fearing you do not know enough, and collecting skills to hide it.' },
  49: { gift: 'You hold clear principles, and you know when something has to change.', watch: 'Rejecting people too fast over a rule you never questioned.' },
  50: { gift: 'You protect the values that keep a group safe and well.', watch: 'Taking on duties that are not yours, or holding on to rules that no longer help.' },
  51: { gift: 'You can meet a shock with courage, and shake others awake.', watch: 'Causing a stir for attention, or needing to be first.' },
  52: { gift: 'You can be still and concentrate for a long time.', watch: 'Restlessness, and moving just to escape feeling stuck.' },
  53: { gift: 'You have the pressure and the energy to begin.', watch: 'Starting many things and finishing few.' },
  54: { gift: 'You are ambitious, and you work to rise.', watch: 'Climbing without scruple, or frustration when nobody notices.' },
  55: { gift: 'You feel in full color, and your moods feed your creativity.', watch: 'Looking for a reason behind every mood, or being swept away by one.' },
  56: { gift: 'You are a storyteller who widens other people’s world.', watch: 'Chasing novelty without a purpose.' },
  57: { gift: 'You have a quiet, exact intuition that speaks once, in the moment.', watch: 'Worry about the future that drowns it out.' },
  58: { gift: 'You bring joy and vitality to making things better.', watch: 'Never being satisfied, and trying to correct every flaw.' },
  59: { gift: 'You break down barriers and get close to people easily.', watch: 'Forcing closeness too soon, or blurring its limits.' },
  60: { gift: 'You accept a limit, and use it as firm ground for something new.', watch: 'Feeling trapped, and resenting the limits you set yourself.' },
  61: { gift: 'You are drawn to mystery and to what can only be known from inside.', watch: 'Obsessing over questions that have no answer.' },
  62: { gift: 'You name things exactly and organize the details.', watch: 'Nitpicking, and losing sight of the whole.' },
  63: { gift: 'You question things, and your doubt finds the flaw in a pattern.', watch: 'Turning that doubt on yourself.' },
  64: { gift: 'Your mind fills with images of the past and many ways to read them.', watch: 'Trying to force sense out of the flood.' },
};
