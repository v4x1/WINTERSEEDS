/**
 * Winter Seeds — the single editable home of the full story text.
 *
 * Everything below is prose. Inline formatting is supported:
 *   **bold**  — emphasized passages (e.g. warnings, the final call to action)
 *   *italic*  — quoted or remembered lines (e.g. Ahmed AD's field notes)
 *
 * Players with personal pages are marked with `players[]`. They are the ONLY
 * players who have one-time codes and personal reveals:
 *   Murad · Vax · Pedro · Ishaq · Khaled · Sky · Yunus · Aboodi
 * Ahmed AD and Gold are supporting characters — they never get codes or pages.
 * The former member mentioned in the story has no code either.
 *
 * The public story below is shown before any code is entered. Never add a
 * player's private story here as a plain paragraph — keep it in `players[]`.
 * Nothing in this file is sent to the browser: public pages read the public
 * story from the API, and private stories are only returned after a code is
 * claimed. Codes themselves never live in this file.
 */

export const publicStory = {
  slug: 'public',
  title: 'Winter Seeds: The Green Legend',
  standfirst:
    'Winter has lasted so long that the valley\u2019s old paths slipped beneath the snow. And beneath the snow, the First Seed has begun to glow again.',
  paragraphs: [
    'Winter had lasted so long that the valley\u2019s old paths disappeared beneath the snow. Beneath a stone ring at its center slept the First Seed, older than anyone\u2019s memory.',
    'Murad found it.',
    'The Seed answered him with green fire. Roots cracked stone. Vines rose at his command. Dead branches began to grow again. The others called him **the Green Legend**. Murad decided the name meant he could never be beaten.',
    'At first, he said he would end the winter. Then he said the world needed to be remade. Murad wanted to destroy the world as it was and build a new one under his control. His power made him certain he had the right to decide what survived.',
    'Vax tried to stop him. When Murad\u2019s forces attacked Vax\u2019s settlement, Vax fought to get Ahmed AD out alive. Murad destroyed the settlement\u2019s great tree. Ahmed AD held the gate long enough for Vax to escape, and died there.',
    'Murad watched with a smile.',
    'Vax remembers that smile as proof Murad felt nothing. Murad tells the story differently: he says the smile was mercy. The truth is harder to bear. He was afraid of what he\u2019d done, and chose to hide his fear behind cruelty.',
    'After the battle, Murad declared war on the rest of the group. Vax began gathering an alliance. Some joined openly. Some refused, hoping the war would pass them by. A few agreed to stand with Vax while secretly sending Murad information. They feared him, and fear made obedience feel like a plan.',
    'Gold heard both sides\u2019 plans but never joined the alliance. Before disappearing from the valley, he passed Vax a damaged map. It showed a path toward the First Seed that Murad\u2019s forces didn\u2019t know about. No one could tell whether Gold had given Vax a way to win or led him into a trap.',
    'Aboodi went beyond the northern boundary during the first weeks of war and never came back. One account calls him dead. Another says he chose to leave. No one found a body, and no one knows which account is true.',
    'The alliance nearly broke before it had truly begun. Old arguments returned. The group disagreed about who could be trusted and whether anyone could stand against Murad\u2019s power. One former member left after a deep change in beliefs. Some say they abandoned the group. Others remember that the group had started treating disagreement as betrayal.',
    'Pedro kept to the underground passages beneath the valley. Khaled tried to hold the alliance together with an oath no one could sign until they spoke honestly. Sky watched the northern ridge, where green lights appeared on nights when Murad\u2019s forces moved. Yunus began recording every version of the story, including the ones people wanted hidden.',
    'Now the alliance has one chance to reach the First Seed. The winter hasn\u2019t ended. The war hasn\u2019t been won. Beneath the snow, the Seed has begun to glow again\u2014and somewhere in the valley, a new shoot is pushing through the ice.',
    '**The story continues in the world of Winter Seeds.**',
  ],
};

export const players = [
  {
    slug: 'murad',
    name: 'Murad',
    title: 'The Green Legend',
    paragraphs: [
      'The green fire chose you, and you became the strongest person in the valley. You can bend roots, break stone, and make frozen ground obey. You call your plan a new beginning. Everyone who refuses you calls it a threat.',
      'You remember Ahmed AD\u2019s death as the moment the others chose war. You tell yourself your smile made you look invincible. But power has started to blur the difference between being feared and being right.',
      'You know Gold had a map. You have told yourself it was useless. You have not told anyone that you ordered your forces to search for it.',
      '**The warning:** The Seed gave you strength. It never promised you were wise enough to use it.',
    ],
  },
  {
    slug: 'vax',
    name: 'Vax',
    title: 'The Fallen Leader',
    paragraphs: [
      'You fought through the fall of your settlement to save Ahmed AD. You escaped; he didn\u2019t. Now you\u2019re trying to reunite the group before Murad can reach the First Seed.',
      'Before the battle, you sent Murad a message offering yourself in Ahmed AD\u2019s place. You never told the others. Murad never answered.',
      'Afterward, Gold gave you a damaged map and vanished. You\u2019ve kept it hidden because one part of it appears to have been marked after Gold left.',
      'Your page ends with a line from Ahmed AD\u2019s old field notes: *\u201cVax will try to carry everyone alone. Don\u2019t let him.\u201d*',
    ],
  },
  {
    slug: 'aboodi',
    name: 'Aboodi',
    title: 'The Northbound Witness',
    paragraphs: [
      'You disappeared beyond the northern ridge during the first weeks of the war. The others argued over what it meant. Some thought you were dead. Some thought you had left them behind.',
      'You went north because you noticed a pattern in the green lights: each time Murad used his power, a second light answered from somewhere beneath the snow. You followed it to an old signal chamber, where the valley\u2019s roots converged.',
      'There, you found the missing piece of Gold\u2019s map. It shows a hidden route to the First Seed\u2014and a warning that the route changes whenever Murad draws on its power. The map could help the alliance reach him, but following it at the wrong moment could trap everyone underground.',
      'You stayed away because you wanted to be certain before bringing the others into danger. While you searched, they made their own stories about why you vanished.',
      'Now the signal has started again. You have the map fragment, proof that Murad\u2019s power is tied to the whole valley, and a choice: return and trust the others with what you found, or keep carrying the secret alone.',
    ],
  },
  {
    slug: 'pedro',
    name: 'Pedro',
    title: 'The Keeper Below',
    paragraphs: [
      'Everyone thought you were hiding from the war. You were mapping the tunnels beneath it. You found the old roots that connect every home to the First Seed\u2014and learned why Murad\u2019s power grows when the others turn against each other.',
      'You once gave Murad a tunnel map to keep captives alive. The map led him to a real hiding place. You still carry the names of the people who were there.',
      'Gold\u2019s map reached you before it reached Vax. You copied it, then hid the original. Your copy shows a second path to the Seed. You have to decide whether the alliance can be trusted with it.',
    ],
  },
  {
    slug: 'ishaq',
    name: 'Ishaq',
    title: 'The Double Promise',
    paragraphs: [
      'You stood close to Murad because you believed the strongest person would decide the war. You passed him information, telling yourself it would keep him from attacking. Some of that information was true.',
      'One report was false. It sent Murad\u2019s forces away from a group of people in hiding\u2014but it also exposed the path Vax was using to contact the alliance.',
      'You heard that Gold had a map and told Murad where to look. You didn\u2019t know Gold had already changed the route. When the truth comes out, your best defense may be the question no one has asked yet: **Who were you trying to save?**',
    ],
  },
  {
    slug: 'khaled',
    name: 'Khaled',
    title: 'Keeper of the Oath',
    paragraphs: [
      'You tried to make the alliance promise it would stand together. Then you realized the group was hiding too much to make an honest oath.',
      'You refused to let them swear until each person named a fear, a mistake, or a secret. Some called that weakness. You called it the only way to tell a real alliance from a group waiting for the strongest leader.',
      'Before he vanished, Aboodi left a mark on the first page of the oath. You never told the others. You don\u2019t know whether it was a promise to return or a final goodbye.',
    ],
  },
  {
    slug: 'sky',
    name: 'Sky',
    title: 'Northwatch',
    paragraphs: [
      'You watched the northern ridge and saw the green lights before Murad\u2019s forces moved. The alliance thinks you know where he\u2019ll strike next.',
      'The lights did not always mean an army was coming. Sometimes they marked a signal from someone inside Murad\u2019s camp. One night, you saw a second light answer from beyond the northern boundary\u2014the same direction Aboodi went.',
      'You kept quiet because you couldn\u2019t prove who was sending either signal. Now one has appeared at the edge of the valley, where no one should be.',
    ],
  },
  {
    slug: 'yunus',
    name: 'Yunus',
    title: 'The Witness',
    paragraphs: [
      'You collected the stories people told about the war. The accounts don\u2019t agree. In one, Vax abandoned Ahmed AD. In another, he offered his life to save him. One says Gold gave Vax a way into the Seed chamber. Another says the map was bait.',
      'Your notes also contain two different accounts of Aboodi\u2019s last night in the valley. You kept every version, including the ones people wanted erased.',
      'Your reveal gives you a page with a name scratched out. The ink beneath it is still wet.',
    ],
  },
];

/** Look a player story up by slug, or null if the slug is unknown. */
export function findPlayerStory(slug) {
  return players.find((p) => p.slug === slug) ?? null;
}

/** Look up the public story. Always present. */
export function getPublicStory() {
  return publicStory;
}
