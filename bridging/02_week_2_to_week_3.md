## What we did last week

Last week was our first time opening the black box! First, we saw how even without looking inside the model, carefully constructed *minimal pairs* can help us form hypotheses about how language models answer a question, and which parts of the input affect their answer. Then, we saw how we can decode information, such as the language of an input, from the internal computation of language models. However, just as we've begun to understand language models, we ran into an age-old adage: *correlation does not imply causation*! This week, we'll start by exploring methods that help us establish causation. We'll start with an overview of this new chapter on causal methods, and then go into a notebook on different types of *interventions* we can apply to language models to test how they change their internal computation.

## What we'll cover this week

This week is our first foray into causal methods for understanding language models! We'll start with an overview of causal methods for mechanistic interpretability, and then go into more technical details by looking into the different sorts of interventions we can perform on the internals of language models.

### Lecture 5: Causal methods for interpretability

In this lecture, we'll provide an overview on causal methods that will guide the rest of our course. We'll discuss *causal mediation*, *causal abstraction*, and *counterfactuals*, which we'll go into in more depth in the coming weeks!

### Lecture 6: Interventions for steering activations

In this notebook, we'll survey different interventions we can perform on neural networks and what we can learn from them. By performing interventions on neural networks, we can simulate *counterfactual* behavior (what *would've* happened had something been different) and start answering questions in the form of, *why* did a language model do the thing it did?

**Learning goals**

* **Ablations**: structured modifications for removing information in the model.
* **Interchange interventions**: swapping activations between different inputs for identifying causally relevant components.
* **Steering**: interventions optimized to induce behavior in the model.
