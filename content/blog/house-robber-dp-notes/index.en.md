---
title: "Plain DP Approach, Explained"
linkTitle: "Plain DP Approach"
description: "Using LeetCode 198 House Robber: from backtracking to the transition equation, then the bottom-up dp array, how to design it, where the answer is, and whether to optimize space."
date: 2026-12-03
draft: false
tags: [study notes, algorithms, dynamic programming, leetcode]
---

On December 3 I went through the basic dynamic programming approach, using LeetCode 198 to help explain it. In [Divide and Conquer, Dynamic Programming, and Greedy](../divide-dp-greedy-comparison/) I wrote that the core of dynamic programming is removing repeated computation. This post applies dynamic programming to a concrete problem.

![A row of houses along a street and a small robot with a notebook](cover.png)

## Problem Summary {#problem}

LeetCode 198, House Robber: there is a row of houses along a street, and each house holds some cash. Adjacent houses have connected alarm systems, so they cannot both be robbed on the same night. Given the amount in each house as `nums`, find the most that can be robbed in one night without triggering the alarm.

For example, `[2,7,9,3,1]` gives at most 12, by robbing houses 1, 3, and 5. The problem is on [LeetCode](https://leetcode.cn/problems/house-robber/).

## From Backtracking to the dp Array {#from-backtrack}

Start by thinking with backtracking. The analysis focuses on the beginning or the end, where the states are easy to analyze. It is similar to climbing stairs: the next state depends only on the previous state, not on how the previous state was reached.

In House Robber, the current state can only come from the adjacent state or the one before it. So the problem reduces to dfs(i) being obtained from dfs(i-1) and dfs(i-2). Since the goal is a maximum, it has the optimal substructure mentioned earlier: the maximum is transformed from earlier maximums. If house i is skipped, the result is dfs(i-1). If house i is robbed, the result comes from dfs(i-2) plus `nums[i]`. Take the larger of the two:

`dfs(i) = max(dfs(i-1), dfs(i-2) + nums[i])`

Drawing the state transition graph for a smaller size helps, and it shows many repeated computations. For example, here is the binary state transition tree for n = 5. The number in each node is the state, and 5 can go to 4 or 3, and so on:

![State transition tree for n = 5](dfs-tree-n5.png)
{caption="State transition tree for n = 5. Orange nodes are repeated subproblems."}

In the tree, 3 appears 2 times, 2 appears 3 times, 1 appears 5 times, and 0 appears 3 times. So by storing the dp array values bottom-up, the repeated computation can be avoided.

But then the problem falls on how to design the dp array, how far it has to be computed, and which value to output as the answer.

My understanding is this: the definition of a dp array is generally a best value, a maximum or a minimum, maintained at state i. The size of the given array is generally the size of the dp array to compute, but the value needed at the very end still has to be analyzed. For this problem, dp[i] is the maximum amount that can be robbed up to index i, and the array has size n. Start from dp[0] = nums[0] and dp[1] = max(nums[0], nums[1]), compute with the transition equation up to dp[n-1], and the output is dp[n-1].

With dynamic programming, the time complexity of the problem drops from O(2^n) to O(n), but the space complexity is O(n), because a dp array of size n is allocated.

## Space Optimization: Whether to Simplify Further {#rolling}

After writing the code and looking at the recurrence, I also found that each step only needs the previous two dp values. So only two dp values, before and before before, need to be kept and updated to finish the iteration.

But then how many iterations to run and what to output at the end becomes a problem, because there is no concrete index to help, and the code also becomes much harder to read. I have no better option here. Instead, similar to mathematical induction, I start from a few small inputs and find the pattern between the input array size n and the number of iterations, and the pattern for the output answer, and compute from that.

So I think that unless the problem requires it, there is no need to simplify the dp array to this point, because the code loses the readability it originally had.

## Summary {#summary}

The plain dp approach: first use backtracking to work out how the states relate, and write the state transition equation. Draw the state transition graph for a small size, find the repeated computation, and switch to storing the dp array bottom-up. Then settle the definition of the dp array and which value to output. The space can be simplified further to just the previous two states, but whether to do that depends on whether the problem needs it.
