## What we did last week

Last week, we systematically explored interchange interventions. *Causal mediation analysis* asks how much of a model’s behavior flows through one internal component (the *mediator*). Mediation tells us *where* information flows, and Lecture 8 shifted our focus to what *role* information plays. *Causal abstraction* describes both a step-by-step algorithm and a neural network as *causal models*: directed acyclic graphs whose nodes are variables, each getting its value from a *mechanism* (a function of its parents). Intervening to fix one variable changes everything downstream, which gives us a way to compare the two. 

## What we'll cover this week

To close our the course, we'll go a little deeper into causal abstraction, and give examples of using this framework in practice. Lecture 9 on **counterfactual design** provides guidance on how to choose pairs that most effectively test a variable; we want to find pairs that change both the variable we care about as well as the counterfactual output of the model, and which cannot be explained equally well by a competing variable. In Lecture 10, we'll see how we can drop the assumption that neurons perfectly implement variables. Neurons in language models are often **polysemantic** (referrring to several unrelated concepts), so **distributed alignment search (DAS)** looks for variables along learned directions in activation space, and we will use it to test whether an intervention can change one attribute of an entity, like the country of Paris, while leaving the others intact.

**Lecture 9: Counterfactual Design for Interchange Interventions**

A big part of interpretability (as well as any science) is scientific interpretation! In this lecture, we'll go into how to design an interchange-intervention experiment, and set ourselves up to interpret the results before we launch anything. Since causal abstraction enables us to encode our hypotheses as causal graphs that make explicit *counterfactual* predictions about the output of a model after an intervention, we can carefully construct a *counterfactual dataset* that includes the exact predictions we make for different variables in the algorithm. In this lecture, we'll go through several examples of setting up causal abstraction experiments that avoid confounds (or "interpretability illusions") from the get-go.

Learning Goals

* Describe a task in terms of **causal variables** and **structural relationships**
* Explain the role of a **counterfactual dataset** in an interchange-intervention experiment
* Distinguish between the three dataset roles (<V>_targeted, <V>_isolated, and random) and know what each is evidence for
* Check a dataset at the **causal-model level** before running neural interventions
* Interpret an **IIA heatmap** as evidence about where a variable may be represented in the network

**Lecture 10: Abstraction Under Translation**

Our last lecture in this release is on *abstraction under translation*. This lecture will revisit the theoretical foundations of causal abstraction, and introduce *Distributed Alignment Search (DAS)*, an effective supervised search for implementations of algorithms in a neural network. We'll have two notebooks for this last lecture: one that lays out the theory on a worked-out toy example, and a second one that will show us how DAS can help disentangle concepts stored in the residual stream of a model (e.g., disentangling the fact that Paris is in France from the fact that people there speak French). DAS is a useful and nuanced tool -- we hope that the lectures hitherto helped build up towards a deeper understanding of this supervised interpretability method!

Learning Goals

* Understand **translations between causal models** at a theoretical level
* Connect translations to the overarching theory of causal abstraction
* Implement **Distributed Alignment Search (DAS)** to automatically search for translations in a supervised manner
