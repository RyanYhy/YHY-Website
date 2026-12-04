---
title: "Divide and Conquer, Dynamic Programming, and Greedy"
linkTitle: Divide, DP, Greedy
description: "Recursion is a tool and the three methods are ideas. Then separate divide and conquer, dynamic programming, and greedy by how their subproblems relate."
date: 2026-11-22
draft: false
tags: [study notes, algorithms, divide and conquer, dynamic programming, greedy]
---

On November 22 I put divide and conquer, dynamic programming, and greedy side by side. The three names are often mentioned together, but they do not solve the same kind of problem. I want to see what each one does first, then decide which one fits a given problem.

![Divide and conquer, dynamic programming, and greedy: three roads at a crossing](cover.png)
{caption="Divide and conquer, dynamic programming, and greedy are three roads for the same problem"}

## Recursion Is a Tool, the Three Are Ideas {#tool-and-idea}

Recursion is a **tool**. Divide and conquer, dynamic programming, and greedy are **ideas**.

Recursion is only a way of writing code: a function calls itself. Divide and conquer can be written with recursion, and dynamic programming can be written with recursion plus memoization. So seeing recursion does not tell me which idea is being used. What I compare below are the three ideas themselves.

## Divide and Conquer: Split, Solve, Merge {#divide}

The essence of divide and conquer is **splitting the problem**. The original problem is split into several smaller subproblems that have the same structure and are independent of each other (they do not overlap). Each one is solved, and the results are merged.

It fits problems with large input: after the split, the two sides do not interfere with each other, and the merge cost has to be low enough. “Low enough” is relative to what the split saves. In the closest-pair problem, for example, the merge only checks a few points in the strip near the dividing line, which is what keeps each level linear. I wrote that step up in [Quoit Design](../quoit-design-closest-pair/).

## Dynamic Programming: Save the Subproblem Answers {#dp}

The essence of dynamic programming is **removing repeated computation**. After the problem is split, many subproblems may overlap, so the same subproblem is solved again and again. Dynamic programming saves each subproblem's answer and looks it up in a table instead of recomputing it.

It needs two conditions: overlapping subproblems, and optimal substructure, meaning an optimal answer to the original problem can be built from optimal answers to its subproblems.

It fits problems that ask for an extreme value, a count, or whether something is feasible, where plain recursion would repeat a lot of work.

## Greedy: Take the Local Best at Each Step, Never Go Back {#greedy}

A greedy algorithm picks the best local choice at every step, and once a choice is made it does not go back and change it.

Because it never goes back, its correctness depends on an extra condition: at every step, the local best must eventually lead to the global best. When that condition fails, greedy only returns some answer, not necessarily an optimal one.

## How the Three Differ {#compare}

All three are about subproblems, so I tell them apart by how the subproblems relate.

If the subproblems do not overlap, I split, solve each, and merge: divide and conquer. If the subproblems overlap heavily, I save their answers and look them up: dynamic programming. Greedy does not rely on that kind of split. It moves along one path, makes a choice at each step, and does not change a choice once it is made.

Divide and conquer and dynamic programming both make the problem smaller. The difference is whether the resulting subproblems repeat.

## Summary {#summary}

Recursion is only a way of writing code. Divide and conquer, dynamic programming, and greedy are ways of solving problems. When I get a problem, I first look at how its subproblems relate: if they do not overlap, split, solve, and merge, which is divide and conquer. If they overlap heavily and plain recursion would repeat work, save the subproblem answers, which is dynamic programming. If I can take the current best at every step and never go back, that is greedy, and I first have to check that the local best really leads to the global best.
