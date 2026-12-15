## What we did last week

We've spent this last week dissecting a simple language model. Given tokens produced so far, a language model calculates probabilities for the next token, and generates text by repeatedly sampling from this distribution. This makes language models *autoregressive*: they read text left-to-right, meaning that they can't use future tokens to inform their predictions for the one they're currently predicting. We also talked about the key components of transformer models: *attention* and *MLP* layers. *Attention* is the transformer's only way to move information between tokens. Meanwhile, *MLP* layers are layers with many parameters that tend to be sparsely activated, which makes them a natural place for language models to store information. All of the parameters of base language models, including both attention and MLPs, are learned from predicting the next token across huge amounts of training data, such as from conversation and text on the internet.

## What we'll cover this week

This week, we'll start from the outside and work our way inwards. The first lecture will give an overview of *behavioral analysis*: what we can (and can't) learn from a language models just by prompting it. The foundations of behavioral analysis (especially constructing and interpreting minimal pairs) will carry over as we start "opening the black box." In our second lecture of this week, we'll start doing exactly that, and start asking ourselves what we can (and can't) learn purely from measuring the internal activations of language models as they process different inputs.

### Lecture 3: Behavioral analysis and input attribution

How can we be sure that a model really learned a concept, and didn't just happen to see the answer somewhere on the internet during training? In this notebook, we'll show how just by carefully constructing inputs, we can get a sense of how language models solve problems. As we'll see, we can often catch models in the act of memorizing the answers to hard questions!

**Learning goals**

* Construct minimal contrasting pairs that assess robustness of the model.
* Run a model on these pairs and measure the accuracy gap between originals and perturbations.
* Interpret the results to identify which examples are likely memorized from pre-training data or just happen to get right.

### Lecture 4: Probes for decoding activations

At last, it's time for us to open the black box, and start understanding what language models do under the hood. We'll start by investigating what language models encode in their representations. Then, we'll test whether the information encoded by these activations is actually used: can we intervene on a language model's activations to predictably change which language it's speaking in? 

**Learning goals**

* **Linear probing**: decoding neural activations with linear transformations.
* **Relationship between probing & steering**: how we turn our ability to predict into a way to control behavior (and why it doesn't always work!).
* **Difference-in-means steering**: simple but effective method for controlling model behavior through its activations.
