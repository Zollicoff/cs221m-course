## What we did last week

Last week's overview laid out the concepts we'll be focusing on for the rest of the course: how *causal methods* help us answer questions about *why* a language model did the thing it did, by helping us simulate *counterfactual* scenarios (how a model *would've* acted had things gone a little different). They key piece to any causal analysis is an *intervention*: a way to systematically manipulate something about a language model, to understand the effect it has on its computation. As we saw, there are infinitely many interventions we can perform on a neural network -- so how do we know what works, and how to understand them? This week, we'll see how interventions play a role in two causal frameworks: *causal mediation* and *causal abstraction*.

## What we'll cover this week

This week, we'll go into related frameworks of causal analysis, *causal mediation* and *causal abstraction*. Causal mediation helps us understand *what's* important -- by testing which components have a causal effect on a model's answer, we can find where the relevant pieces of information are stored. Causal abstraction helps us understand *how* these pieces fit together, and what information each piece stores, by aligning components of neural networks with variables in a high-level algorithm.

**Lecture 7: Causal Mediation Analysis**

Where do language models store pieces of information, such as the fact that Paris is in France? To answer this question, we can test which components of the language model *mediate* the answer to the question, "Where is Paris?". By tracing the flow of information from the input to the output, we can identify which parts of the neural network are responsible for the overall computation.

Learning Goals

* **Causal mediation analysis**: intervening on each model component to measure its causal effect on model output.
* **Tracing information flow**: how to read and interpret plots that trace the flow of information in the model when processing a specific input.
* **Entity binding**: an initial glimpse into how models track state and compute relations between two entities in context.
* **Composition of interventions**: how applying interventions from multiple sources can help us identify more fine-grained concepts in the model's activations.

**Lecture 8: Introduction to Causal Abstraction**

The second part of this week will be our first introduction into *causal abstraction*, a closely related framework to causal mediation, that seeks to understand *how* different components of the language model shape its final answer. We'll build up a theoretical connection between algorithms, causal graphs, and neural networks, and establish a fundamental approach to testing whether a neural network implements a particular algorithm. 

Learning Goals

* **Algorithms as causal models**: understand algorithms as causal models with variables, values, and mechanisms
* **Neural networks as causal models**: understand neural networks as causal models with variables, values, and mechanisms
* **Interchange interventions**: interventions that simulate the value a variable would have taken if a different input were provided
* **Causal abstraction as implementation**: understand implementation as causal abstraction, where an algorithm is implemented when it abstracts the underlying system
